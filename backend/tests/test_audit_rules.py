from app.services.audit_rules import check_missing_data


VALID_TRANSACTION = {
    "transaction_id": "TXN001",
    "date": "2026-10-21",
    "vendor": "Campus Bookstore",
    "category": "supplies",
    "amount": 75.50,
    "receipt_attached": "yes",
    "approval_status": "not_required",
}


def test_valid_transaction_passes():
    assert check_missing_data(VALID_TRANSACTION) is None


def test_missing_field_is_flagged():
    transaction = VALID_TRANSACTION.copy()
    del transaction["vendor"]

    result = check_missing_data(transaction)

    assert result is not None
    assert result["rule_id"] == "MISSING_DATA"
    assert result["severity"] == "Medium"
    assert "vendor" in result["fields"]


def test_blank_string_is_flagged():
    transaction = VALID_TRANSACTION.copy()
    transaction["category"] = "   "

    result = check_missing_data(transaction)

    assert result is not None
    assert "category" in result["fields"]


def test_multiple_missing_fields_are_reported():
    transaction = VALID_TRANSACTION.copy()
    transaction["vendor"] = ""
    transaction["amount"] = None

    result = check_missing_data(transaction)

    assert set(result["fields"]) == {"vendor", "amount"}


def test_zero_amount_is_not_missing():
    transaction = VALID_TRANSACTION.copy()
    transaction["amount"] = 0

    assert check_missing_data(transaction) is None


def test_missing_receipt_value_is_not_missing_data():
    transaction = VALID_TRANSACTION.copy()
    transaction["receipt_attached"] = "no"

    assert check_missing_data(transaction) is None