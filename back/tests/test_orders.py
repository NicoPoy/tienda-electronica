from fastapi.testclient import TestClient

from store.api import create_app
from store.orders import JsonOrderRepository
from store.repository import JsonProductRepository


def test_history_by_dni_preserves_sale_details(tmp_path, monkeypatch):
    monkeypatch.delenv("VERCEL", raising=False)
    monkeypatch.setenv("ADMIN_TOKEN", "test-admin")
    products = JsonProductRepository(tmp_path / "products.json")
    orders_path = tmp_path / "orders.json"
    client = TestClient(create_app(products, JsonOrderRepository(orders_path)))
    headers = {"Authorization": "Bearer test-admin"}
    product = client.post("/api/products", headers=headers, json={
        "name": "Producto de prueba", "category": "Prueba", "price": 19.99, "stock": 5,
    }).json()
    order_data = {"dni": "12.345.678", "items": [{"product_id": product["id"], "quantity": 3}]}
    assert client.post("/api/orders", json=order_data).status_code == 401
    sale = client.post("/api/orders", headers=headers, json=order_data)
    assert sale.status_code == 201
    assert sale.json()["total"] == "59.97"
    assert "dni" not in sale.json()
    client.delete(f"/api/products/{product['id']}", headers=headers)
    restarted = TestClient(create_app(products, JsonOrderRepository(orders_path)))
    history = restarted.post("/api/orders/history", json={"dni": "12345678"})
    assert history.status_code == 200
    assert history.headers["cache-control"] == "no-store"
    assert history.json()[0]["items"][0]["name"] == "Producto de prueba"
    assert history.json()[0]["total"] == "59.97"
    assert restarted.post("/api/orders/history", json={"dni": "87654321"}).json() == []
    assert restarted.post("/api/orders/history", json={"dni": "12abc345678"}).status_code == 422
    assert restarted.post("/api/orders/history", json={"dni": ""}).status_code == 422


def test_history_requires_persistent_storage_on_vercel(monkeypatch):
    monkeypatch.setenv("VERCEL", "1")
    client = TestClient(create_app())
    assert client.post("/api/orders/history", json={"dni": "12345678"}).status_code == 503
