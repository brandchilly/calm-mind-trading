# Booking slots + diagnostic funnel lead API tests (date/time validation, 409 double-booking, admin/CSV)
import os
import csv
import io
from datetime import datetime, timedelta, timezone

import pytest
import requests
from bson import ObjectId
from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv("/app/frontend/.env")
load_dotenv("/app/backend/.env")
BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
API = f"{BASE_URL}/api"
ADMIN = {"username": os.environ["ADMIN_USERNAME"], "password": os.environ["ADMIN_PASSWORD"]}
IST = timezone(timedelta(hours=5, minutes=30))
CREATED = []


def today_ist():
    return datetime.now(IST).date()


def free_slot(offset_start=30):
    s = requests.get(f"{API}/booking-slots").json()
    booked = set(s["booked"])
    for off in range(offset_start, 45):
        d = today_ist() + timedelta(days=off)
        if d.weekday() == 6:
            continue
        for t in s["times"]:
            if f"{d.isoformat()} {t}" not in booked:
                return d.isoformat(), t
    pytest.skip("no free slot")


def payload(date, time, **kw):
    p = {"full_name": "TEST_Funnel User", "email": "funnel@test.example", "phone": "9876543210",
         "experience": "1–2 years", "trading_style": ["Intraday"], "capital": "₹2–10 lakh",
         "challenge": "FOMO", "consent": True, "cta_source": "hero",
         "preferred_date": date, "preferred_time": time}
    p.update(kw)
    return p


@pytest.fixture(scope="module")
def token():
    r = requests.post(f"{API}/admin/login", json=ADMIN)
    if r.status_code != 200:
        pytest.skip("admin login failed")
    return r.json()["token"]


@pytest.fixture(scope="module", autouse=True)
def cleanup():
    yield
    if CREATED:
        db = MongoClient(os.environ["MONGO_URL"])[os.environ["DB_NAME"]]
        db.diagnostic_leads.delete_many({"_id": {"$in": [ObjectId(i) for i in CREATED]}})


def test_booking_slots_shape():
    r = requests.get(f"{API}/booking-slots")
    assert r.status_code == 200
    d = r.json()
    assert d["times"] == ["10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"]
    assert d["days_ahead"] == 45
    assert isinstance(d["booked"], list)


def test_create_booking_then_slot_booked_and_409(token):
    date, time = free_slot()
    r = requests.post(f"{API}/diagnostic-leads", json=payload(date, time))
    assert r.status_code == 201, r.text
    CREATED.append(r.json()["id"])
    assert f"{date} {time}" in requests.get(f"{API}/booking-slots").json()["booked"]
    r2 = requests.post(f"{API}/diagnostic-leads", json=payload(date, time, email="funnel2@test.example"))
    assert r2.status_code == 409
    assert "slot" in r2.json()["detail"].lower()
    rows = requests.get(f"{API}/admin/diagnostic_leads", headers={"Authorization": f"Bearer {token}"}).json()
    row = next(x for x in rows if x["id"] == CREATED[-1])
    assert row["preferred_date"] == date and row["preferred_time"] == time
    csv_r = requests.get(f"{API}/admin/diagnostic_leads/export", headers={"Authorization": f"Bearer {token}"})
    rd = list(csv.DictReader(io.StringIO(csv_r.text.lstrip("\ufeff"))))
    assert "preferred_date" in rd[0] and "preferred_time" in rd[0]
    assert any(x["preferred_date"] == date and x["preferred_time"] == time for x in rd)


def _sunday():
    d = today_ist() + timedelta(days=1)
    while d.weekday() != 6:
        d += timedelta(days=1)
    return d.isoformat()


@pytest.mark.parametrize("date,time", [
    ((today_ist() - timedelta(days=1)).isoformat(), "10:00"),   # past
    (_sunday(), "10:00"),                                        # Sunday
    ((today_ist() + timedelta(days=46)).isoformat(), "10:00"),  # >45 days
    ("2026-13-45", "10:00"),                                     # malformed
    ((today_ist() + timedelta(days=10)).isoformat(), "13:00"),  # lunch not a slot
    ((today_ist() + timedelta(days=10)).isoformat(), "9:00"),
])
def test_invalid_date_time_rejected(date, time):
    r = requests.post(f"{API}/diagnostic-leads", json=payload(date, time))
    assert r.status_code == 422, r.text


def test_missing_date_time_rejected():
    p = payload("x", "x")
    p.pop("preferred_date"); p.pop("preferred_time")
    assert requests.post(f"{API}/diagnostic-leads", json=p).status_code == 422


def test_today_past_time_rejected():
    now = datetime.now(IST)
    if now.weekday() == 6 or now.hour < 11:
        pytest.skip("not applicable now")
    r = requests.post(f"{API}/diagnostic-leads", json=payload(now.date().isoformat(), "10:00"))
    assert r.status_code == 422


@pytest.mark.parametrize("override", [
    {"trading_style": []}, {"consent": False}, {"phone": "5876543210"}, {"email": "bad"}, {"capital": "x"},
])
def test_other_validation(override):
    date, time = free_slot(35)
    assert requests.post(f"{API}/diagnostic-leads", json=payload(date, time, **override)).status_code == 422
