from pydantic import BaseModel, ConfigDict, Field, HttpUrl, field_validator


class ProductInput(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    name: str = Field(min_length=1, max_length=120)
    category: str = Field(min_length=1, max_length=60)
    description: str = Field(default="", max_length=2000)
    price: float = Field(gt=0, le=1_000_000_000, allow_inf_nan=False)
    stock: int = Field(ge=0, le=1_000_000, strict=True)
    image_url: HttpUrl | None = None

    @field_validator("price")
    @classmethod
    def validate_price_precision(cls, value: float) -> float:
        if round(value, 2) != value:
            raise ValueError("El precio admite hasta dos decimales.")
        return value


class Product(ProductInput):
    id: str
