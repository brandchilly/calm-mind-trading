# Zero to Consistency API regression tests: leads, webinar, admin auth/list/export
import os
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

CREATED = {"diagnostic_leads": [], "webinar_registrations": []}


def _free_slot():
    # pick a free bookable slot far ahead so tests don't block near-term real slots
    from datetime import datetime, timedelta, timezone
    s = requests.get(f"{API}/booking-slots").json()
    today = datetime.now(timezone(timedelta(hours=5, minutes=30))).date()
    for off in range(25, 45):
        d = today + timedelta(days=off)
        if d.weekday() == 6:
            continue
        for t in s["times"]:
            if f"{d.isoformat()} {t}" not in s["booked"]:
                return d.isoformat(), t


def lead_payload(**kw):
    d, t = _free_slot()
    p = {"preferred_date": d, "preferred_time": t,
        "full_name": "TEST_Lead User", "email": "lead@test.example", "phone": "9876543210",
        "experience": "1–2 years", "trading_style": ["Intraday", "F&O"], "capital": "₹2–10 lakh",
        "challenge": "FOMO", "message": "TEST msg", "consent": True, "cta_source": "hero",
    }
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
    db = MongoClient(os.environ["MONGO_URL"])[os.environ["DB_NAME"]]
    for coll, ids in CREATED.items():
        if ids:
            db[coll].delete_many({"_id": {"$in": [ObjectId(i) for i in ids]}})


# Health / config
def test_root_and_config():
    assert requests.get(f"{API}/").json()["message"] == "Zero to Consistency API"
    c = requests.get(f"{API}/config").json()
    assert "calendly_url" in c and "whatsapp_number" in c


# Diagnostic leads
def test_create_lead_and_verify_in_admin(token):
    r = requests.post(f"{API}/diagnostic-leads", json=lead_payload())
    assert r.status_code == 201, r.text
    lid = r.json()["id"]
    CREATED["diagnostic_leads"].append(lid)
    rows = requests.get(f"{API}/admin/diagnostic_leads", headers={"Authorization": f"Bearer {token}"}).json()
    row = next(x for x in rows if x["id"] == lid)
    assert row["phone"] == "+919876543210"
    assert row["trading_style"] == ["Intraday", "F&O"]
    assert row["cta_source"] == "hero"
    assert "_id" not in row


@pytest.mark.parametrize("override", [
    {"consent": False}, {"phone": "5876543210"}, {"phone": "98765"}, {"email": "bad"},
    {"trading_style": []}, {"experience": "10 years"}, {"full_name": " "}, {"challenge": "x"},
])
def test_lead_validation(override):
    r = requests.post(f"{API}/diagnostic-leads", json=lead_payload(**override))
    assert r.status_code == 422, (override, r.status_code)


def test_lead_phone_with_91_prefix():
    r = requests.post(f"{API}/diagnostic-leads", json=lead_payload(phone="+91 98765 43210"))
    assert r.status_code == 201
    CREATED["diagnostic_leads"].append(r.json()["id"])


# Webinar
def test_create_webinar_and_verify(token):
    r = requests.post(f"{API}/webinar-registrations", json={
        "full_name": "TEST_Web User", "email": "web@test.example", "phone": "8123456789", "experience_years": 5, "cta_source": "webinar"})
    assert r.status_code == 201
    wid = r.json()["id"]
    CREATED["webinar_registrations"].append(wid)
    rows = requests.get(f"{API}/admin/webinar_registrations", headers={"Authorization": f"Bearer {token}"}).json()
    assert any(x["id"] == wid and x["email"] == "web@test.example" for x in rows)


def test_webinar_invalid_phone():
    r = requests.post(f"{API}/webinar-registrations", json={"full_name": "TEST_x", "email": "a@test.example", "phone": "123"})
    assert r.status_code == 422


# Admin auth
def test_admin_login_wrong():
    r = requests.post(f"{API}/admin/login", json={"username": "admin", "password": "nope"})
    assert r.status_code == 401
    assert r.json()["detail"] == "Invalid ID or password"


@pytest.mark.parametrize("name", ["diagnostic_leads", "webinar_registrations"])
def test_admin_requires_token(name):
    assert requests.get(f"{API}/admin/{name}").status_code == 401
    assert requests.get(f"{API}/admin/{name}", headers={"Authorization": "Bearer bogus"}).status_code == 401
    assert requests.get(f"{API}/admin/{name}/export").status_code == 401


def test_admin_unknown_collection(token):
    r = requests.get(f"{API}/admin/admin_sessions", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 422


@pytest.mark.parametrize("name", ["diagnostic_leads", "webinar_registrations"])
def test_export_csv(token, name):
    r = requests.get(f"{API}/admin/{name}/export", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200
    assert "text/csv" in r.headers["content-type"]
    assert f'{name}.csv' in r.headers["content-disposition"]
    text = r.content.decode("utf-8-sig")
    expected = "created_at,preferred_date,preferred_time,full_name" if name == "diagnostic_leads" else "created_at,full_name,email,phone"
    assert text.splitlines()[0].startswith(expected)


def test_logout_invalidates():
    t = requests.post(f"{API}/admin/login", json=ADMIN).json()["token"]
    h = {"Authorization": f"Bearer {t}"}
    assert requests.post(f"{API}/admin/logout", headers=h).status_code == 200
    assert requests.get(f"{API}/admin/diagnostic_leads", headers=h).status_code == 401
