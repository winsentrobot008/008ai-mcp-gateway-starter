"""Starter route skeleton with one static bearer token (401 example)."""

from __future__ import annotations

import os
from fastapi import APIRouter, Header, HTTPException

STATIC_TOKEN = "<STATIC_TOKEN>"


def _expected_token() -> str:
    return os.environ.get("APP_STATIC_TOKEN", "").strip()


def _require_static_token(authorization: str | None) -> None:
    expected = _expected_token()
    if not expected or expected == STATIC_TOKEN:
        raise HTTPException(
            status_code=500,
            detail={"code": "STATIC_TOKEN_NOT_CONFIGURED", "message": "Set APP_STATIC_TOKEN to a long random value."},
        )
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=401,
            detail={"code": "UNAUTHORIZED", "message": "Missing bearer token."},
        )
    provided = authorization[len("Bearer "):].strip()
    if provided != expected:
        raise HTTPException(
            status_code=401,
            detail={"code": "UNAUTHORIZED", "message": "Bearer token is not recognized."},
        )


def build_static_router() -> APIRouter:
    router = APIRouter(prefix="/api/v1/agent", tags=["starter"])

    @router.post("/jobs")
    def submit_job(payload: dict, authorization: str | None = Header(default=None)):
        _require_static_token(authorization)
        return {"ok": True, "job_id": "mock-job-1", "status": "accepted", "echo": payload}

    return router
