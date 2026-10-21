
from typing import Any

from fastapi import FastAPI
from pydantic import BaseModel, Field

from app.services.audit_rules import run_audit

app = FastAPI(
    title="AuditAI API",
    description="Automated financial auditing for student organizations.",
    version="0.1.0",
)


class AuditRequest(BaseModel):
    transactions: list[dict[str, Any]] = Field(min_length=1)


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.post("/audit")
def audit_transactions(request: AuditRequest):
    return run_audit(request.transactions)
