from __future__ import annotations

import base64
import hashlib

from cryptography.fernet import Fernet, InvalidToken

from app.core.config import settings

PREFIX = "enc.v1:"


def _build_key() -> bytes:
    configured = settings.encryption_key.strip()
    if configured:
        return configured.encode("utf-8")

    digest = hashlib.sha256(settings.secret_key.encode("utf-8")).digest()
    return base64.urlsafe_b64encode(digest)


FERNET = Fernet(_build_key())


def encrypt_text(value: str | None) -> str | None:
    if value is None:
        return None
    if value.startswith(PREFIX):
        return value
    token = FERNET.encrypt(value.encode("utf-8")).decode("utf-8")
    return f"{PREFIX}{token}"


def decrypt_text(value: str | None) -> str | None:
    if value is None:
        return None
    if not value.startswith(PREFIX):
        return value
    token = value.removeprefix(PREFIX).encode("utf-8")
    try:
        return FERNET.decrypt(token).decode("utf-8")
    except InvalidToken:
        return value
