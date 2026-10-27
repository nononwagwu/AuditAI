from app.services.audit_rules import check_missing_data
from app.services.audit_rules import check_approval_threshold
from app.services.audit_rules import check_budget_caps
from app.services.audit_rules import (
    check_restricted_vendor,
    check_missing_receipt,
)
from app.services.audit_rules import check_duplicate_transactions
from app.services.audit_rules import run_audit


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


def test_purchase_over_500_without_approval_is_flagged():
    transaction = VALID_TRANSACTION.copy()
    transaction["amount"] = 600
    transaction["approval_status"] = "pending"

    result = check_approval_threshold(transaction)

    assert result is not None
    assert result["severity"] == "High"


def test_purchase_over_500_with_approval_and_approver_passes():
    transaction = VALID_TRANSACTION.copy()
    transaction["amount"] = 600
    transaction["approval_status"] = "approved"
    transaction["approver"] = "Jane Smith"

    assert check_approval_threshold(transaction) is None


def test_exactly_500_does_not_trigger_rule():
    transaction = VALID_TRANSACTION.copy()
    transaction["amount"] = 500

    assert check_approval_threshold(transaction) is None


def test_approved_purchase_without_approver_is_flagged():
    transaction = VALID_TRANSACTION.copy()
    transaction["amount"] = 750
    transaction["approval_status"] = "approved"
    transaction["approver"] = ""

    result = check_approval_threshold(transaction)

    assert result is not None
    assert "approver name is missing" in result["details"]


def test_purchase_over_500_with_invalid_status_is_flagged():
    transaction = VALID_TRANSACTION.copy()
    transaction["amount"] = 750
    transaction["approval_status"] = "not_required"
    transaction["approver"] = "Jane Smith"

    result = check_approval_threshold(transaction)

    assert result is not None
    assert "approval_status is not approved" in result["details"]


def test_budget_cap_exceeded():
    transactions = [
        {"category": "food", "amount": 2000},
        {"category": "food", "amount": 700},
    ]

    findings = check_budget_caps(transactions)

    assert len(findings) == 1
    assert findings[0]["category"] == "food"
    assert findings[0]["total_spending"] == 2700
    assert findings[0]["over_budget_by"] == 100
    assert findings[0]["severity"] == "High"


def test_spending_equal_to_cap_passes():
    transactions = [
        {"category": "food", "amount": 2600},
    ]

    assert check_budget_caps(transactions) == []


def test_categories_are_calculated_separately():
    transactions = [
        {"category": "food", "amount": 2500},
        {"category": "travel", "amount": 4900},
    ]

    assert check_budget_caps(transactions) == []


def test_category_matching_ignores_case_and_whitespace():
    transactions = [
        {"category": "Food", "amount": 2000},
        {"category": " food ", "amount": 700},
    ]

    findings = check_budget_caps(transactions)

    assert len(findings) == 1
    assert findings[0]["category"] == "food"

def test_restricted_vendor_is_flagged():
    transaction = VALID_TRANSACTION.copy()
    transaction["vendor"] = "GiftCard Store"

    result = check_restricted_vendor(transaction)

    assert result is not None
    assert result["severity"] == "High"


def test_restricted_vendor_matching_ignores_case():
    transaction = VALID_TRANSACTION.copy()
    transaction["vendor"] = "  GIFTCard STORE  "

    assert check_restricted_vendor(transaction) is not None


def test_similar_but_nonmatching_vendor_passes():
    transaction = VALID_TRANSACTION.copy()
    transaction["vendor"] = "GiftCard Store Downtown"

    assert check_restricted_vendor(transaction) is None


def test_receipt_marked_no_is_flagged():
    transaction = VALID_TRANSACTION.copy()
    transaction["receipt_attached"] = "no"

    result = check_missing_receipt(transaction)

    assert result is not None
    assert result["severity"] == "Medium"


def test_blank_receipt_is_flagged():
    transaction = VALID_TRANSACTION.copy()
    transaction["receipt_attached"] = ""

    assert check_missing_receipt(transaction) is not None


def test_receipt_marked_yes_passes():
    transaction = VALID_TRANSACTION.copy()
    transaction["receipt_attached"] = "yes"

    assert check_missing_receipt(transaction) is None


def test_duplicate_transactions_are_flagged():
    first = VALID_TRANSACTION.copy()
    second = VALID_TRANSACTION.copy()
    second["transaction_id"] = "TXN002"

    findings = check_duplicate_transactions([first, second])

    assert len(findings) == 1
    assert findings[0]["transaction_id"] == "TXN002"
    assert findings[0]["matched_transaction_id"] == "TXN001"
    assert findings[0]["severity"] == "Medium"


def test_different_amounts_are_not_duplicates():
    first = VALID_TRANSACTION.copy()
    second = VALID_TRANSACTION.copy()
    second["transaction_id"] = "TXN002"
    second["amount"] = 80.00

    assert check_duplicate_transactions([first, second]) == []


def test_vendor_matching_ignores_case_and_whitespace():
    first = VALID_TRANSACTION.copy()
    second = VALID_TRANSACTION.copy()
    second["transaction_id"] = "TXN002"
    second["vendor"] = "  CAMPUS BOOKSTORE "

    findings = check_duplicate_transactions([first, second])

    assert len(findings) == 1


def test_missing_comparison_fields_are_skipped():
    first = VALID_TRANSACTION.copy()
    second = VALID_TRANSACTION.copy()
    second["transaction_id"] = "TXN002"
    second["date"] = ""

    assert check_duplicate_transactions([first, second]) == []

def test_run_audit_returns_summary():
    valid = VALID_TRANSACTION.copy()

    result = run_audit([valid])

    assert result["total_transactions"] == 1
    assert result["flagged_transactions"] == 0
    assert result["passed_transactions"] == 1
    assert result["findings_count"] == 0


def test_run_audit_combines_multiple_findings():
    transaction = VALID_TRANSACTION.copy()
    transaction["amount"] = 600
    transaction["approval_status"] = "pending"
    transaction["approver"] = ""
    transaction["receipt_attached"] = "no"
    transaction["vendor"] = "GiftCard Store"

    result = run_audit([transaction])

    rule_ids = {finding["rule_id"] for finding in result["findings"]}

    assert "APPROVAL_THRESHOLD" in rule_ids
    assert "RESTRICTED_VENDOR" in rule_ids
    assert "MISSING_RECEIPT" in rule_ids
    assert result["flagged_transactions"] == 1


def test_run_audit_detects_duplicates():
    first = VALID_TRANSACTION.copy()
    second = VALID_TRANSACTION.copy()
    second["transaction_id"] = "TXN002"

    result = run_audit([first, second])

    assert result["total_transactions"] == 2
    assert result["flagged_transactions"] == 1
    assert result["findings_count"] == 1


def test_run_audit_detects_category_budget_overrun():
    transactions = [
        {
            **VALID_TRANSACTION,
            "transaction_id": f"FOOD{i}",
            "category": "food",
            "amount": 1000,
        }
        for i in range(3)
    ]

    result = run_audit(transactions)

    budget_findings = [
        finding for finding in result["findings"]
        if finding["rule_id"] == "BUDGET_CAP"
    ]

    assert len(budget_findings) == 1
    assert budget_findings[0]["total_spending"] == 3000
    assert budget_findings[0]["over_budget_by"] == 400

def test_purchase_at_500_01_without_approval_is_flagged():
    transaction = VALID_TRANSACTION.copy()
    transaction["amount"] = 500.01
    transaction["approval_status"] = "pending"

    result = check_approval_threshold(transaction)

    assert result is not None
    assert result["severity"] == "High"

def test_budget_cap_handles_numeric_string_amount():
    transactions = [
        {"category": "food", "amount": "2700.00"},
    ]

    findings = check_budget_caps(transactions)

    assert len(findings) == 1
    assert findings[0]["total_spending"] == 2700.00
def test_budget_cap_handles_invalid_amount():
    transactions = [
        {"category": "food", "amount": "invalid"},
    ]

    findings = check_budget_caps(transactions)

    assert findings == []

def test_duplicate_transactions_detects_numeric_string_amounts():
    transactions = [
        {
            "transaction_id": "TXN001",
            "vendor": "Campus Bookstore",
            "date": "2026-10-21",
            "amount": 100.00,
        },
        {
            "transaction_id": "TXN002",
            "vendor": "Campus Bookstore",
            "date": "2026-10-21",
            "amount": "100.00",
        },
    ]

    findings = check_duplicate_transactions(transactions)

    assert len(findings) == 1
    assert findings[0]["transaction_id"] == "TXN002"
    assert findings[0]["matched_transaction_id"] == "TXN001"


def test_duplicate_transactions_does_not_flag_different_amounts():
    transactions = [
        {
            "transaction_id": "TXN001",
            "vendor": "Campus Bookstore",
            "date": "2026-10-21",
            "amount": 100.00,
        },
        {
            "transaction_id": "TXN002",
            "vendor": "Campus Bookstore",
            "date": "2026-10-21",
            "amount": 100.01,
        },
    ]

    findings = check_duplicate_transactions(transactions)

    assert findings == []

def test_run_audit_counts_flagged_transaction_only_once():
    transaction = {
        "transaction_id": "TXN100",
        "date": "2026-10-21",
        "vendor": "Campus Bookstore",
        "category": "supplies",
        "amount": 750.00,
        "receipt_attached": "no",
        "approval_status": "pending",
        "approver": "",
    }

    result = run_audit([transaction])

    assert result["total_transactions"] == 1
    assert result["flagged_transactions"] == 1
    assert result["passed_transactions"] == 0
    assert result["findings_count"] >= 2

