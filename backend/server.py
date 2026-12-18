import asyncio
import csv
import io
import os
import re
import secrets
import logging
from contextlib import suppress
from datetime import datetime, timezone, timedelta
from pathlib import Path
from typing import Annotated, List, Literal, Optional

from dotenv import load_dotenv
from fastapi import FastAPI, APIRouter, Depends, HTTPException, Header
from fastapi.responses import StreamingResponse
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, BeforeValidator, ConfigDict, EmailStr, Field, field_validator
from pymongo import ASCENDING, DESCENDING, IndexModel
from pymongo.errors import DuplicateKeyError
from starlette.middleware.cors import CORSMiddleware

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

client = AsyncIOMotorClient(os.environ['MONGO_URL'])
db = client[os.environ['DB_NAME']]

ADMIN_USERNAME = os.environ['ADMIN_USERNAME']
ADMIN_PASSWORD = os.environ['ADMIN_PASSWORD']
SESSION_HOURS = 12

INDEXES: dict[str, list[IndexModel]] = {
    "diagnostic_leads": [
        IndexModel([("created_at", DESCENDING)], name="created_at_desc"),
        IndexModel([("preferred_date", ASCENDING), ("preferred_time", ASCENDING)], name="slot_unique", unique=True,
                   partialFilterExpression={"preferred_date": {"$type": "string", "$gt": ""}}),
    ],
    "webinar_registrations": [IndexModel([("created_at", DESCENDING)], name="created_at_desc")],
    "admin_sessions": [
        IndexModel([("token", ASCENDING)], name="token", unique=True),
        IndexModel([("expires_at", ASCENDING)], name="expires_ttl", expireAfterSeconds=0),
    ],
}


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:
                logging.getLogger(__name__).error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)


PyObjectId = Annotated[str, BeforeValidator(str)]


class BaseDocument(BaseModel):
    model_config = ConfigDict(populate_by_name=True)
    id: Optional[PyObjectId] = Field(default=None, alias="_id")

    def to_mongo(self) -> dict:
        return self.model_dump(by_alias=True, exclude={"id"})

    @classmethod
    def from_mongo(cls, doc: dict):
        return cls.model_validate(doc)


PHONE_RE = re.compile(r"^[6-9]\d{9}$")
IST = timezone(timedelta(hours=5, minutes=30))
SLOT_TIMES = ["10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"]
BOOKING_DAYS = 45


def normalize_phone(v: str) -> str:
    digits = re.sub(r"\D", "", v or "")
    if len(digits) == 12 and digits.startswith("91"):
        digits = digits[2:]
    if not PHONE_RE.match(digits):
        raise ValueError("Enter a valid 10-digit Indian mobile number")
    return "+91" + digits


Experience = Literal["<1 year", "1–2 years", "2–5 years", "5+ years"]
Style = Literal["Intraday", "F&O", "Swing", "Other"]
Capital = Literal["Below ₹2 lakh", "₹2–10 lakh", "₹10–50 lakh", "₹50 lakh–₹1 crore", "Above ₹1 crore"]
Challenge = Literal["FOMO", "Revenge Trading", "Moving Stop Loss", "Exiting Too Early",
                    "Not Following Plan", "Overtrading", "Other"]


class ContactIn(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    phone: str

    @field_validator("full_name")
    @classmethod
    def strip_name(cls, v: str) -> str:
        v = v.strip()
        if len(v) < 2:
            raise ValueError("Full name is required")
        return v

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v: str) -> str:
        return normalize_phone(v)


class DiagnosticLeadIn(ContactIn):
    preferred_date: str
    preferred_time: str
    experience: Experience
    trading_style: List[Style] = Field(min_length=1)
    capital: Capital
    challenge: Challenge
    message: Optional[str] = Field(default="", max_length=2000)
    consent: bool
    cta_source: Optional[str] = Field(default="", max_length=40)

    @field_validator("preferred_time")
    @classmethod
    def check_time(cls, v: str) -> str:
        if v not in SLOT_TIMES:
            raise ValueError("Please choose an available time slot")
        return v

    @field_validator("preferred_date")
    @classmethod
    def check_date(cls, v: str) -> str:
        try:
            d = datetime.strptime(v, "%Y-%m-%d").date()
        except ValueError:
            raise ValueError("Please choose a valid date")
        today = datetime.now(IST).date()
        if d < today or d > today + timedelta(days=BOOKING_DAYS) or d.weekday() == 6:
            raise ValueError("Please choose an available date")
        return v

    @field_validator("consent")
    @classmethod
    def must_consent(cls, v: bool) -> bool:
        if not v:
            raise ValueError("Consent is required")
        return v


class WebinarIn(ContactIn):
    experience_years: float = Field(le=60)
    cta_source: Optional[str] = Field(default="", max_length=40)

    @field_validator("experience_years")
    @classmethod
    def eligible(cls, v: float) -> float:
        if v < 2:
            raise ValueError("This masterclass is for traders with at least 2 years of trading experience")
        return v


class DiagnosticLead(BaseDocument):
    full_name: str
    email: str
    phone: str
    preferred_date: str = ""
    preferred_time: str = ""
    experience: str
    trading_style: List[str]
    capital: str
    challenge: str
    message: Optional[str] = ""
    consent: bool
    cta_source: Optional[str] = ""
    created_at: str


class WebinarRegistration(BaseDocument):
    full_name: str
    email: str
    phone: str
    experience_years: Optional[float] = None
    cta_source: Optional[str] = ""
    created_at: str


class LoginIn(BaseModel):
    username: str
    password: str


app = FastAPI()
api_router = APIRouter(prefix="/api")


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


@api_router.get("/")
async def root():
    return {"message": "Zero to Consistency API"}


@api_router.get("/config")
async def public_config():
    return {
        "calendly_url": os.environ.get("CALENDLY_URL", ""),
        "whatsapp_number": os.environ.get("WHATSAPP_NUMBER", ""),
    }


@api_router.get("/booking-slots")
async def booking_slots():
    today = datetime.now(IST).date().isoformat()
    docs = await db.diagnostic_leads.find(
        {"preferred_date": {"$gte": today}}, {"_id": 0, "preferred_date": 1, "preferred_time": 1}
    ).to_list(2000)
    return {
        "times": SLOT_TIMES,
        "days_ahead": BOOKING_DAYS,
        "booked": [f"{d['preferred_date']} {d['preferred_time']}" for d in docs],
    }


@api_router.post("/diagnostic-leads", status_code=201)
async def create_lead(payload: DiagnosticLeadIn):
    slot_dt = datetime.strptime(f"{payload.preferred_date} {payload.preferred_time}", "%Y-%m-%d %H:%M").replace(tzinfo=IST)
    if slot_dt <= datetime.now(IST):
        raise HTTPException(status_code=422, detail="That time has already passed. Please choose another slot.")
    taken = await db.diagnostic_leads.find_one({"preferred_date": payload.preferred_date, "preferred_time": payload.preferred_time})
    if taken:
        raise HTTPException(status_code=409, detail="This slot was just booked. Please go back and pick another time.")
    lead = DiagnosticLead(**payload.model_dump(), created_at=now_iso())
    try:
        res = await db.diagnostic_leads.insert_one(lead.to_mongo())
    except DuplicateKeyError:
        raise HTTPException(status_code=409, detail="This slot was just booked. Please go back and pick another time.")
    return {"id": str(res.inserted_id), "ok": True}


@api_router.post("/webinar-registrations", status_code=201)
async def create_registration(payload: WebinarIn):
    reg = WebinarRegistration(**payload.model_dump(), created_at=now_iso())
    res = await db.webinar_registrations.insert_one(reg.to_mongo())
    return {"id": str(res.inserted_id), "ok": True}


@api_router.post("/admin/login")
async def admin_login(payload: LoginIn):
    ok_user = secrets.compare_digest(payload.username, ADMIN_USERNAME)
    ok_pass = secrets.compare_digest(payload.password, ADMIN_PASSWORD)
    if not (ok_user and ok_pass):
        raise HTTPException(status_code=401, detail="Invalid ID or password")
    token = secrets.token_urlsafe(32)
    await db.admin_sessions.insert_one({
        "token": token,
        "expires_at": datetime.now(timezone.utc) + timedelta(hours=SESSION_HOURS),
    })
    return {"token": token}


async def require_admin(authorization: str = Header(default="")) -> None:
    token = authorization.removeprefix("Bearer ").strip()
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    session = await db.admin_sessions.find_one({"token": token})
    if not session or session["expires_at"].replace(tzinfo=timezone.utc) < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Session expired")


@api_router.post("/admin/logout", dependencies=[Depends(require_admin)])
async def admin_logout(authorization: str = Header(default="")):
    await db.admin_sessions.delete_one({"token": authorization.removeprefix("Bearer ").strip()})
    return {"ok": True}


COLLECTIONS = {
    "diagnostic_leads": (DiagnosticLead, ["created_at", "preferred_date", "preferred_time", "full_name", "email", "phone", "experience",
                                          "trading_style", "capital", "challenge", "message", "consent", "cta_source"]),
    "webinar_registrations": (WebinarRegistration, ["created_at", "full_name", "email", "phone", "experience_years", "cta_source"]),
}


async def fetch_all(name: str) -> list[dict]:
    model, _ = COLLECTIONS[name]
    docs = await db[name].find({}).sort("created_at", -1).to_list(5000)
    return [model.from_mongo(d).model_dump() for d in docs]


@api_router.get("/admin/{name}", dependencies=[Depends(require_admin)])
async def admin_list(name: Literal["diagnostic_leads", "webinar_registrations"]):
    return await fetch_all(name)


@api_router.get("/admin/{name}/export", dependencies=[Depends(require_admin)])
async def admin_export(name: Literal["diagnostic_leads", "webinar_registrations"]):
    rows = await fetch_all(name)
    _, cols = COLLECTIONS[name]
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(cols)
    for r in rows:
        writer.writerow([", ".join(r[c]) if isinstance(r[c], list) else r[c] for c in cols])
    data = "\ufeff" + buf.getvalue()
    return StreamingResponse(
        iter([data]), media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{name}.csv"'},
    )


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')


@app.on_event("startup")
async def start_index_build():
    app.state.index_task = asyncio.create_task(ensure_indexes())


@app.on_event("shutdown")
async def shutdown_db_client():
    app.state.index_task.cancel()
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    client.close()
