from fastapi.testclient import TestClient

from store.api import create_app
from store.repository import JsonProductRepository


def test_demo_admin_login_and_protected_writes(tmp_path, monkeypatch):
    monkeypatch.delenv("VERCEL", raising=False)
    monkeypatch.delenv("ADMIN_USERNAME", raising=False)
    monkeypatch.delenv("ADMIN_PASSWORD", raising=False)
    monkeypatch.delenv("ADMIN_TOKEN", raising=False)
    monkeypatch.setenv("APP_ENV", "development")
    client = TestClient(create_app(JsonProductRepository(tmp_path / "products.json")))
    assert client.post("/api/auth/login", auth=("admin", "wrong")).status_code == 401
    assert client.post("/api/auth/login", auth=("other", "admin")).status_code == 401
    login = client.post("/api/auth/login", auth=("admin", "admin"))
    assert login.status_code == 200
    assert login.json() == {"username": "admin"}
    assert login.headers["cache-control"] == "no-store"
    data = {"name": "Prueba", "category": "Prueba", "price": 10, "stock": 1}
    assert client.post("/api/products", json=data).status_code == 401
    assert client.post("/api/products", json=data, auth=("admin", "admin")).status_code == 201
    assert client.get("/api/products").status_code == 200
    assert client.post("/api/auth/login", headers={"Authorization": "Basic ???"}).status_code == 401


def test_demo_credentials_require_explicit_opt_in_in_production(tmp_path, monkeypatch):
    monkeypatch.delenv("VERCEL", raising=False)
    monkeypatch.delenv("ADMIN_PASSWORD", raising=False)
    monkeypatch.delenv("ADMIN_USERNAME", raising=False)
    monkeypatch.delenv("ADMIN_TOKEN", raising=False)
    monkeypatch.setenv("APP_ENV", "production")
    monkeypatch.setenv("DEMO_ADMIN_ENABLED", "false")
    client = TestClient(create_app(JsonProductRepository(tmp_path / "products.json")))
    assert client.post("/api/auth/login", auth=("admin", "admin")).status_code == 503
    monkeypatch.setenv("DEMO_ADMIN_ENABLED", "true")
    assert client.post("/api/auth/login", auth=("admin", "admin")).status_code == 200
    monkeypatch.setenv("ADMIN_PASSWORD", "configured-password")
    assert client.post("/api/auth/login", auth=("admin", "admin")).status_code == 401
    assert client.post("/api/auth/login", auth=("admin", "configured-password")).status_code == 200
