import base64
import binascii
import hmac
import os

from fastapi import HTTPException


def verify_admin(authorization: str | None) -> str:
    legacy_token = os.getenv("ADMIN_TOKEN", "")
    if legacy_token and authorization and hmac.compare_digest(authorization, f"Bearer {legacy_token}"):
        return os.getenv("ADMIN_USERNAME", "admin")

    username = os.getenv("ADMIN_USERNAME", "admin")
    password = os.getenv("ADMIN_PASSWORD", "")
    demo_enabled = os.getenv("DEMO_ADMIN_ENABLED", "").lower() == "true"
    development = not os.getenv("VERCEL") and os.getenv("APP_ENV", "development") == "development"
    if not password and (development or demo_enabled):
        password = "admin"
    if not password:
        raise HTTPException(status_code=503, detail="Acceso administrativo no configurado.")

    invalid = HTTPException(
        status_code=401,
        detail="Usuario o contraseña incorrectos.",
        headers={"WWW-Authenticate": "Basic"},
    )
    if not authorization or not authorization.startswith("Basic "):
        raise invalid
    try:
        decoded = base64.b64decode(authorization[6:], validate=True).decode("utf-8")
        supplied_username, supplied_password = decoded.split(":", 1)
    except (ValueError, UnicodeDecodeError, binascii.Error):
        raise invalid
    valid_username = hmac.compare_digest(supplied_username.encode(), username.encode())
    valid_password = hmac.compare_digest(supplied_password.encode(), password.encode())
    if not (valid_username and valid_password):
        raise invalid
    return username
