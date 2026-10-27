
import json


from app.services.database import (
    get_audit,
    init_db,
    save_audit,
    set_database_path,
)


def test_save_and_retrieve_audit(tmp_path):
    set_database_path(tmp_path / "test_auditai.db")
    init_db()

    transactions = [
        {
            "transaction_id": "TXN001",
            "vendor": "Campus Bookstore",
            "amount": 75.50,
        }
    ]

    audit_result = {
        "total_transactions": 1,
        "flagged_transactions": 1,
        "passed_transactions": 0,
        "findings_count": 1,
        "findings": [
            {
                "transaction_id": "TXN001",
                "rule": "missing_receipt",
            }
        ],
    }

    audit_id = save_audit(audit_result, transactions)
    saved_audit = get_audit(audit_id)

    assert saved_audit is not None
    assert saved_audit["audit_id"] == audit_id
    assert saved_audit["summary"]["total_transactions"] == 1
    assert saved_audit["transactions"] == transactions
    assert saved_audit["findings"] == audit_result["findings"]


def test_get_audit_returns_none_for_unknown_id(tmp_path):
    set_database_path(tmp_path / "test_auditai.db")
    init_db()

    assert get_audit("audit-that-does-not-exist") is None
