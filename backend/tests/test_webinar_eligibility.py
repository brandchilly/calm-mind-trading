# Webinar registration eligibility tests (iteration 5): numeric experience_years; <2 or >60 or missing -> 422, >=2 -> 201; admin list + CSV include experience_years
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
    r = requests.post(f"{API}/admin/login", json={"username": os.environ["ADMIN_USERNAME"], "password": os.environ["ADMIN_PASSWORD"]})
    if r.status_code != 200:
        pytest.skip("admin login failed")
    return r.json()["token"]


@pytest.fixture(scope="module", autouse=True)
def cleanup():
    yield
    if CREATED:
        c = MongoClient(os.environ["MONGO_URL"])
        c[os.environ["DB_NAME"]].webinar_registrations.delete_many({"_id": {"$in": [ObjectId(i) for i in CREATED]}})


def _payload(exp, email, key="experience_years"):
    p = {"full_name": "TEST_Elig User", "email": email, "phone": "8123456789", "cta_source": "webinar"}
    if exp is not None:
        p[key] = exp
    return p


def test_missing_experience_422():
    r = requests.post(f"{API}/webinar-registrations", json=_payload(None, "t5_none@test.example"))
    assert r.status_code == 422


def test_old_string_field_only_422():
    r = requests.post(f"{API}/webinar-registrations", json=_payload("5+ years", "t5_old@test.example", key="experience"))
    assert r.status_code == 422


@pytest.mark.parametrize("exp", [0, 1, 1.5, 1.99, -3])
def test_ineligible_experience_422(exp):
    r = requests.post(f"{API}/webinar-registrations", json=_payload(exp, "t5_inel@test.example"))
    assert r.status_code == 422, r.text


def test_ineligible_message():
    r = requests.post(f"{API}/webinar-registrations", json=_payload(1, "t5_inel@test.example"))
    assert "2 years" in r.text


@pytest.mark.parametrize("exp", [61, 100, "abc"])
def test_invalid_experience_422(exp):
    r = requests.post(f"{API}/webinar-registrations", json=_payload(exp, "t5_bad@test.example"))
    assert r.status_code == 422


@pytest.mark.parametrize("exp,email", [(2, "t5_2@test.example"), (3.5, "t5_35@test.example"), (60, "t5_60@test.example"), ("10", "t5_10s@test.example")])
def test_eligible_experience_201_and_persisted(exp, email, token):
    r = requests.post(f"{API}/webinar-registrations", json=_payload(exp, email))
    assert r.status_code == 201, r.text
    wid = r.json()["id"]
    CREATED.append(wid)
    rows = requests.get(f"{API}/admin/webinar_registrations", headers={"Authorization": f"Bearer {token}"}).json()
    row = next(x for x in rows if x["id"] == wid)
    assert float(row["experience_years"]) == float(exp)
    assert row["email"] == email
    assert row["phone"] == "+918123456789"
    assert "_id" not in row


def test_ineligible_not_saved(token):
    rows = requests.get(f"{API}/admin/webinar_registrations", headers={"Authorization": f"Bearer {token}"}).json()
    assert not any(x["email"] in ("t5_inel@test.example", "t5_bad@test.example", "t5_none@test.example") for x in rows)


def test_csv_includes_experience_years(token):
    r = requests.get(f"{API}/admin/webinar_registrations/export", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200
    lines = r.content.decode("utf-8-sig").splitlines()
    assert lines[0] == "created_at,full_name,email,phone,experience_years,cta_source"
    if CREATED:
        assert any("t5_35@test.example" in l and "3.5" in l for l in lines)


def test_admin_list_requires_auth():
    assert requests.get(f"{API}/admin/webinar_registrations").status_code == 401
