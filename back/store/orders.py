import json
import os
import re
from datetime import datetime, timezone
from decimal import Decimal
from pathlib import Path
from threading import RLock
from typing import Protocol
from uuid import uuid4

from pydantic import BaseModel, ConfigDict, Field, field_validator

from .service import ProductService


def normalize_dni(value: str) -> str:
    normalized = value.strip().replace(".", "").replace(" ", "")
    if not re.fullmatch(r"[0-9]{7,8}", normalized):
        raise ValueError("Ingresá un DNI de 7 u 8 números.")
    return normalized


class HistoryQuery(BaseModel):
    model_config = ConfigDict(extra="forbid")
    dni: str = Field(max_length=20)

    @field_validator("dni")
    @classmethod
    def validate_dni(cls, value: str) -> str:
        return normalize_dni(value)


class OrderLineInput(BaseModel):
    model_config = ConfigDict(extra="forbid")
    product_id: str
    quantity: int = Field(ge=1, le=1000000, strict=True)


class OrderInput(HistoryQuery):
    items: list[OrderLineInput] = Field(min_length=1, max_length=100)


class OrderLine(BaseModel):
    product_id: str
    name: str
    quantity: int
    unit_price: Decimal
    subtotal: Decimal


class OrderSummary(BaseModel):
    id: str
    created_at: datetime
    status: str = "confirmed"
    items: list[OrderLine]
    total: Decimal


class Order(OrderSummary):
    dni: str


class OrderRepository(Protocol):
    def list_by_dni(self, dni: str) -> list[Order]: ...
    def save(self, order: Order) -> None: ...


class JsonOrderRepository:
    """Local single-process storage, pending a persistent database adapter."""

    def __init__(self, path: Path) -> None:
        self._path = path
        self._lock = RLock()

    def _read(self) -> list[Order]:
        if not self._path.exists():
            return []
        return [Order.model_validate(item) for item in json.loads(self._path.read_text(encoding="utf-8"))]

    def list_by_dni(self, dni: str) -> list[Order]:
        with self._lock:
            return sorted(
                [order for order in self._read() if order.dni == dni],
                key=lambda order: order.created_at,
                reverse=True,
            )

    def save(self, order: Order) -> None:
        with self._lock:
            orders = self._read()
            self._path.parent.mkdir(parents=True, exist_ok=True)
            temporary = self._path.with_suffix(".tmp")
            temporary.write_text(
                json.dumps([item.model_dump(mode="json") for item in [*orders, order]], ensure_ascii=False),
                encoding="utf-8",
            )
            os.replace(temporary, self._path)


class OrderService:
    def __init__(self, repository: OrderRepository, products: ProductService) -> None:
        self._repository = repository
        self._products = products

    def history(self, dni: str) -> list[OrderSummary]:
        return [
            OrderSummary(**order.model_dump(exclude={"dni"}))
            for order in self._repository.list_by_dni(dni)
        ]

    def record(self, data: OrderInput) -> OrderSummary:
        quantities: dict[str, int] = {}
        for item in data.items:
            quantities[item.product_id] = quantities.get(item.product_id, 0) + item.quantity
        items = []
        for product_id, quantity in quantities.items():
            product = self._products.get(product_id)
            unit_price = Decimal(str(product.price))
            items.append(OrderLine(
                product_id=product.id, name=product.name, quantity=quantity,
                unit_price=unit_price, subtotal=unit_price * quantity,
            ))
        order = Order(
            id=str(uuid4()), dni=data.dni, created_at=datetime.now(timezone.utc),
            items=items, total=sum((item.subtotal for item in items), Decimal("0")),
        )
        self._repository.save(order)
        return OrderSummary(**order.model_dump(exclude={"dni"}))
