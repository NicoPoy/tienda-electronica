import hmac
import os
from pathlib import Path

from fastapi import Depends, FastAPI, Header, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .domain import Product, ProductInput
from .repository import InMemoryProductRepository, JsonProductRepository, ProductRepository
from .service import ProductNotFound, ProductService
from .orders import HistoryQuery, JsonOrderRepository, OrderInput, OrderRepository, OrderService, OrderSummary


def create_app(
    repository: ProductRepository | None = None,
    order_repository: OrderRepository | None = None,
) -> FastAPI:
    app = FastAPI(title="API de tienda de electrónica", version="0.1.0")
    if repository is None:
        if os.getenv("VERCEL"):
            repository = InMemoryProductRepository()
        else:
            path = Path(os.getenv("CATALOG_FILE", str(Path(__file__).resolve().parent.parent / "data" / "catalog.json")))
            repository = JsonProductRepository(path)
    service = ProductService(repository)
    if order_repository is None and not os.getenv("VERCEL"):
        order_path = Path(os.getenv("ORDERS_FILE", str(Path(__file__).resolve().parent.parent / "data" / "orders.json")))
        order_repository = JsonOrderRepository(order_path)
    orders = OrderService(order_repository, service) if order_repository is not None else None
    ephemeral_deployment = bool(os.getenv("VERCEL")) and isinstance(repository, InMemoryProductRepository)
    origins = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[origin.strip() for origin in origins.split(",") if origin.strip()],
        allow_methods=["GET", "POST", "PUT", "DELETE"],
        allow_headers=["Content-Type", "Authorization"],
    )

    def require_admin(authorization: str | None = Header(default=None)) -> None:
        if ephemeral_deployment:
            raise HTTPException(status_code=503, detail="La edición requiere almacenamiento persistente en Vercel.")
        token = os.getenv("ADMIN_TOKEN", "")
        if token:
            if not authorization or not hmac.compare_digest(authorization, f"Bearer {token}"):
                raise HTTPException(status_code=401, detail="Credencial de administración inválida.")
        elif os.getenv("VERCEL") or os.getenv("APP_ENV", "development") != "development":
            raise HTTPException(status_code=503, detail="Administración no configurada.")

    @app.exception_handler(ProductNotFound)
    async def product_not_found(_request, _error):
        return JSONResponse(status_code=404, content={"detail": "Producto no encontrado."})

    @app.get("/api/health")
    def health():
        return {"status": "ok"}

    @app.get("/api/products", response_model=list[Product])
    def list_products():
        return service.list()

    @app.get("/api/products/{product_id}", response_model=Product)
    def get_product(product_id: str):
        return service.get(product_id)

    @app.post("/api/products", response_model=Product, status_code=201, dependencies=[Depends(require_admin)])
    def create_product(data: ProductInput):
        return service.create(data)

    @app.put("/api/products/{product_id}", response_model=Product, dependencies=[Depends(require_admin)])
    def update_product(product_id: str, data: ProductInput):
        return service.update(product_id, data)

    @app.delete("/api/products/{product_id}", status_code=204, dependencies=[Depends(require_admin)])
    def delete_product(product_id: str):
        service.delete(product_id)
        return Response(status_code=204)

    @app.post("/api/orders/history", response_model=list[OrderSummary])
    def order_history(query: HistoryQuery, response: Response):
        response.headers["Cache-Control"] = "no-store"
        if orders is None:
            raise HTTPException(status_code=503, detail="El historial requiere almacenamiento persistente.")
        return orders.history(query.dni)

    @app.post("/api/orders", response_model=OrderSummary, status_code=201, dependencies=[Depends(require_admin)])
    def record_order(data: OrderInput, response: Response):
        response.headers["Cache-Control"] = "no-store"
        if orders is None:
            raise HTTPException(status_code=503, detail="Los pedidos requieren almacenamiento persistente.")
        return orders.record(data)

    return app
