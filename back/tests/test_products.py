from fastapi.testclient import TestClient

from store.api import create_app
from store.repository import JsonProductRepository


def test_catalog_crud_and_validation(tmp_path, monkeypatch):
    monkeypatch.delenv("VERCEL", raising=False)
    monkeypatch.setenv("APP_ENV", "development")
    monkeypatch.delenv("ADMIN_TOKEN", raising=False)
    path = tmp_path / "catalog.json"
    client = TestClient(create_app(JsonProductRepository(path)))
    client.headers["Authorization"] = "Basic YWRtaW46YWRtaW4="
    assert client.get("/api/products").json() == []
    data = {"name": "Producto de prueba", "category": "Pruebas", "price": 10, "stock": 2}
    assert client.post("/api/products", json={**data, "price": -1}).status_code == 422
    created = client.post("/api/products", json=data)
    assert created.status_code == 201
    product_id = created.json()["id"]
    assert TestClient(create_app(JsonProductRepository(path))).get("/api/products").json()[0]["id"] == product_id
    assert client.put(f"/api/products/{product_id}", json={**data, "stock": 3}).json()["stock"] == 3
    assert client.delete(f"/api/products/{product_id}").status_code == 204
    assert client.get(f"/api/products/{product_id}").status_code == 404


def test_admin_requires_token_when_configured(tmp_path, monkeypatch):
    monkeypatch.delenv("VERCEL", raising=False)
    monkeypatch.setenv("ADMIN_TOKEN", "test-secret")
    client = TestClient(create_app(JsonProductRepository(tmp_path / "catalog.json")))
    data = {"name": "Prueba", "category": "Pruebas", "price": 10, "stock": 1}
    assert client.post("/api/products", json=data).status_code == 401
    assert client.post("/api/products", json=data, headers={"Authorization": "Bearer test-secret"}).status_code == 201


def test_vercel_disables_ephemeral_writes(monkeypatch):
    monkeypatch.setenv("VERCEL", "1")
    client = TestClient(create_app())
    assert client.get("/api/products").json() == []
    assert client.post("/api/products", json={
        "name": "Prueba", "category": "Pruebas", "price": 10, "stock": 1,
    }).status_code == 503
