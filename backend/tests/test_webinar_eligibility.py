# Webinar registration experience-eligibility tests (iteration 4): 422 for <2 yrs, 201 for 2+ yrs, admin list + CSV include experience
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
CREATED = []


@pytest.fixture(scope="module")
def token():
    r = requests.post(f"{API}/admin/login", json={"username": "admin", "password": "ZtC-Calm-Trader-2026"})
    if r.status_code != 200:
        pytest.skip("admin login failed")
    return r.json()["token"]


@pytest.fixture(scope="module", autouse=True)
def cleanup():
    yield
    if CREATED:
        c = MongoClient(os.environ["MONGO_URL"])
        c[os.environ["DB_NAME"]].webinar_registrations.delete_many({"_id": {"$in": [ObjectId(i) for i in CREATED]}})


def _payload(exp, email):
    p = {"full_name": "TEST_Elig User", "email": email, "phone": "8123456789", "cta_source": "webinar"}
    if exp is not None:
        p["experience"] = exp
    return p


def test_missing_experience_422():
    r = requests.post(f"{API}/webinar-registrations", json=_payload(None, "t4_none@test.example"))
    assert r.status_code == 422


@pytest.mark.parametrize("exp", ["<1 year", "1–2 years"])
def test_ineligible_experience_422(exp):
    r = requests.post(f"{API}/webinar-registrations", json=_payload(exp, "t4_inel@test.example"))
    assert r.status_code == 422
    assert "2 years" in r.text


def test_invalid_experience_value_422():
    r = requests.post(f"{API}/webinar-registrations", json=_payload("10 years", "t4_bad@test.example"))
    assert r.status_code == 422


@pytest.mark.parametrize("exp,email", [("2–5 years", "t4_25@test.example"), ("5+ years", "t4_5p@test.example")])
def test_eligible_experience_201_and_persisted(exp, email, token):
    r = requests.post(f"{API}/webinar-registrations", json=_payload(exp, email))
    assert r.status_code == 201, r.text
    wid = r.json()["id"]
    CREATED.append(wid)
    rows = requests.get(f"{API}/admin/webinar_registrations", headers={"Authorization": f"Bearer {token}"}).json()
    row = next(x for x in rows if x["id"] == wid)
    assert row["experience"] == exp
    assert row["email"] == email
    assert row["phone"] == "+918123456789"
    assert "_id" not in row


def test_ineligible_not_saved(token):
    rows = requests.get(f"{API}/admin/webinar_registrations", headers={"Authorization": f"Bearer {token}"}).json()
    assert not any(x["email"] == "t4_inel@test.example" for x in rows)


def test_csv_includes_experience(token):
    r = requests.get(f"{API}/admin/webinar_registrations/export", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200
    lines = r.content.decode("utf-8-sig").splitlines()
    assert lines[0] == "created_at,full_name,email,phone,experience,cta_source"
    if CREATED:
        assert any("t4_25@test.example" in l and "2–5 years" in l for l in lines)


def test_admin_list_requires_auth():
    assert requests.get(f"{API}/admin/webinar_registrations").status_code == 401
