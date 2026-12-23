from .domain import Product, ProductInput
from .repository import ProductRepository


class ProductNotFound(Exception):
    pass


class ProductService:
    def __init__(self, repository: ProductRepository) -> None:
        self._repository = repository

    def list(self) -> list[Product]:
        return self._repository.list()

    def get(self, product_id: str) -> Product:
        product = self._repository.get(product_id)
        if product is None:
            raise ProductNotFound()
        return product

    def create(self, data: ProductInput) -> Product:
        return self._repository.create(data)

    def update(self, product_id: str, data: ProductInput) -> Product:
        product = self._repository.update(product_id, data)
        if product is None:
            raise ProductNotFound()
        return product

    def delete(self, product_id: str) -> None:
        if not self._repository.delete(product_id):
            raise ProductNotFound()
