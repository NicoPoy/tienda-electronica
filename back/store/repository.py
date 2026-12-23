import json
import os
from pathlib import Path
from threading import RLock
from typing import Protocol
from uuid import uuid4

from .domain import Product, ProductInput


class ProductRepository(Protocol):
    def list(self) -> list[Product]: ...
    def get(self, product_id: str) -> Product | None: ...
    def create(self, data: ProductInput) -> Product: ...
    def update(self, product_id: str, data: ProductInput) -> Product | None: ...
    def delete(self, product_id: str) -> bool: ...


class InMemoryProductRepository:
    """Temporary storage. Replace this adapter when a database is chosen."""

    def __init__(self) -> None:
        self._products: dict[str, Product] = {}
        self._lock = RLock()

    def list(self) -> list[Product]:
        with self._lock:
            return [product.model_copy(deep=True) for product in self._products.values()]

    def get(self, product_id: str) -> Product | None:
        with self._lock:
            product = self._products.get(product_id)
            return product.model_copy(deep=True) if product else None

    def create(self, data: ProductInput) -> Product:
        product = Product(id=str(uuid4()), **data.model_dump())
        with self._lock:
            self._products[product.id] = product
        return product.model_copy(deep=True)

    def update(self, product_id: str, data: ProductInput) -> Product | None:
        with self._lock:
            if product_id not in self._products:
                return None
            product = Product(id=product_id, **data.model_dump())
            self._products[product_id] = product
            return product.model_copy(deep=True)

    def delete(self, product_id: str) -> bool:
        with self._lock:
            return self._products.pop(product_id, None) is not None


class JsonProductRepository:
    """Local development storage with atomic file replacement."""

    def __init__(self, path: Path) -> None:
        self._path = path
        self._lock = RLock()

    def _read(self) -> list[Product]:
        if not self._path.exists():
            return []
        return [Product.model_validate(item) for item in json.loads(self._path.read_text(encoding="utf-8"))]

    def _write(self, products: list[Product]) -> None:
        self._path.parent.mkdir(parents=True, exist_ok=True)
        temporary = self._path.with_suffix(".tmp")
        temporary.write_text(
            json.dumps([p.model_dump(mode="json") for p in products], ensure_ascii=False, indent=2),
            encoding="utf-8",
        )
        os.replace(temporary, self._path)

    def list(self) -> list[Product]:
        with self._lock:
            return self._read()

    def get(self, product_id: str) -> Product | None:
        return next((p for p in self.list() if p.id == product_id), None)

    def create(self, data: ProductInput) -> Product:
        with self._lock:
            products = self._read()
            product = Product(id=str(uuid4()), **data.model_dump())
            self._write([*products, product])
            return product

    def update(self, product_id: str, data: ProductInput) -> Product | None:
        with self._lock:
            products = self._read()
            for index, current in enumerate(products):
                if current.id == product_id:
                    product = Product(id=product_id, **data.model_dump())
                    products[index] = product
                    self._write(products)
                    return product
            return None

    def delete(self, product_id: str) -> bool:
        with self._lock:
            products = self._read()
            remaining = [p for p in products if p.id != product_id]
            if len(remaining) == len(products):
                return False
            self._write(remaining)
            return True
