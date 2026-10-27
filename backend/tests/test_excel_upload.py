
from io import BytesIO
from pathlib import Path

from fastapi.testclient import TestClient
from openpyxl import Workbook

from app.main import app

client = TestClient(app)

SAMPLE_WORKBOOK = (
    Path(__file__).parents[1]
    / "sample_data"
    / "auditai_sample_financial_workbook.xlsx"
)


def test_upload_valid_workbook():
    with SAMPLE_WORKBOOK.open("rb") as workbook:
        response = client.post(
            "/audit/upload",
            files={
                "file": (
                    SAMPLE_WORKBOOK.name,
                    workbook,
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                )
            },
        )

    assert response.status_code == 200

    data = response.json()
    assert data["total_transactions"] == 11
    assert data["findings_count"] == 6
    assert data["flagged_transactions"] == 3


def test_upload_rejects_unsupported_extension():
    response = client.post(
        "/audit/upload",
        files={"file": ("transactions.csv", b"vendor,amount\nStore,50", "text/csv")},
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Upload an Excel .xlsx file."


def test_upload_rejects_empty_file():
    response = client.post(
        "/audit/upload",
        files={"file": ("empty.xlsx", b"", "application/octet-stream")},
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "The uploaded file is empty."


def test_upload_rejects_workbook_missing_required_sheets():
    workbook = Workbook()
    sheet = workbook.active
    sheet.title = "Transactions"
    sheet.append([
        "transaction_id",
        "date",
        "vendor",
        "category",
        "amount",
        "receipt_attached",
        "approval_status",
        "approver",
    ])
    sheet.append([
        "TXN001",
        "2026-10-21",
        "Campus Store",
        "supplies",
        50,
        "yes",
        "not_required",
        "",
    ])

    buffer = BytesIO()
    workbook.save(buffer)
    buffer.seek(0)

    response = client.post(
        "/audit/upload",
        files={
            "file": (
                "missing_sheet.xlsx",
                buffer.getvalue(),
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            )
        },
    )

    assert response.status_code == 400
    assert "Missing required sheet(s)" in response.json()["detail"]


def test_health_endpoint_still_works():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_retrieve_saved_audit():
    with SAMPLE_WORKBOOK.open("rb") as workbook:
        upload_response = client.post(
            "/audit/upload",
            files={
                "file": (
                    SAMPLE_WORKBOOK.name,
                    workbook,
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                )
            },
        )

    assert upload_response.status_code == 200
    audit_id = upload_response.json()["audit_id"]

    response = client.get(f"/audit/{audit_id}")

    assert response.status_code == 200

    saved_audit = response.json()
    assert saved_audit["audit_id"] == audit_id
    assert "summary" in saved_audit
    assert "transactions" in saved_audit
    assert "findings" in saved_audit


def test_retrieve_unknown_audit_returns_404():
    response = client.get("/audit/unknown-audit-id")

    assert response.status_code == 404
    assert response.json()["detail"] == "Audit not found."

