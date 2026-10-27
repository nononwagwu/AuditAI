
REQUIRED_FIELDS = [
    "transaction_id",
    "date",
    "vendor",
    "category",
    "amount",
    "receipt_attached",
    "approval_status",
]


def get_transaction_details(transaction: dict) -> dict:
    """Include transaction information in transaction-level findings."""
    return {
        "transaction_id": transaction.get("transaction_id"),
        "date": transaction.get("date"),
        "vendor": transaction.get("vendor"),
        "amount": transaction.get("amount"),
        "category": transaction.get("category"),
        "approval_status": transaction.get("approval_status"),
        "receipt_attached": transaction.get("receipt_attached"),
        "approver": transaction.get("approver"),
        "notes": transaction.get("notes"),
    }


def check_missing_data(transaction: dict) -> dict | None:
    """Flag a transaction when a required field is blank or missing."""
    missing_fields = [
        field
        for field in REQUIRED_FIELDS
        if (
            field not in transaction
            or transaction[field] is None
            or (
                isinstance(transaction[field], str)
                and not transaction[field].strip()
            )
        )
    ]

    if not missing_fields:
        return None

    return {
        **get_transaction_details(transaction),
        "rule_id": "MISSING_DATA",
        "rule_name": "Missing Data",
        "severity": "Medium",
        "message": "Required transaction fields are missing.",
        "fields": missing_fields,
    }


def check_approval_threshold(transaction: dict) -> dict | None:
    """Flag purchases over $500 without valid approval."""
    amount = transaction.get("amount")

    if amount is None or amount <= 500:
        return None

    approval_status = str(
        transaction.get("approval_status") or ""
    ).strip().casefold()

    approver = str(transaction.get("approver") or "").strip()

    if approval_status == "approved" and approver:
        return None

    reasons = []

    if approval_status != "approved":
        reasons.append("approval_status is not approved")

    if not approver:
        reasons.append("approver name is missing")

    return {
        **get_transaction_details(transaction),
        "rule_id": "APPROVAL_THRESHOLD",
        "rule_name": "Approval Threshold",
        "severity": "High",
        "message": (
            "Purchase exceeds $500 and does not meet approval requirements."
        ),
        "details": reasons,
    }


BUDGET_CAPS = {
    "food": 2600,
    "travel": 5000,
    "supplies": 1200,
    "event": 7000,
    "printing": 1300,
    "fundraising": 1300,
    "marketing": 2100,
    "equipment": 5200,
}


def check_budget_caps(
    transactions: list[dict],
    budget_caps: dict[str, float] | None = None,
) -> list[dict]:
    """Flag categories whose cumulative spending exceeds their budget cap."""
    caps = BUDGET_CAPS if budget_caps is None else {
        str(category).strip().casefold(): float(limit)
        for category, limit in budget_caps.items()
    }

    totals = {}

    for transaction in transactions:
        category = str(
            transaction.get("category") or ""
        ).strip().casefold()
        amount = transaction.get("amount")

        if category not in caps or amount is None:
            continue
        try:
            amount = float(amount)
        except (TypeError, ValueError):
            continue

        totals[category] = totals.get(category, 0) + amount

        

    findings = []

    for category, total in totals.items():
        cap = caps[category]

        if total > cap:
            findings.append({
                "rule_id": "BUDGET_CAP",
                "rule_name": "Budget Cap Review",
                "severity": "High",
                "category": category,
                "total_spending": round(total, 2),
                "budget_cap": cap,
                "over_budget_by": round(total - cap, 2),
                "message": (
                    f"{category.title()} spending exceeds its "
                    f"${cap:,.2f} budget cap."
                ),
            })

    return findings


RESTRICTED_VENDORS = {
    "giftcard store",
    "venmo transfer",
    "campus bar & lounge",
    "luxury boutique",
}


def check_restricted_vendor(transaction: dict) -> dict | None:
    """Flag vendors that exactly match the fictional watchlist."""
    vendor = str(transaction.get("vendor") or "").strip().casefold()

    if vendor not in RESTRICTED_VENDORS:
        return None

    return {
        **get_transaction_details(transaction),
        "rule_id": "RESTRICTED_VENDOR",
        "rule_name": "Restricted Vendor Review",
        "severity": "High",
        "message": (
            f"Vendor '{transaction.get('vendor')}' matches "
            "the restricted vendor watchlist."
        ),
    }


def check_missing_receipt(transaction: dict) -> dict | None:
    """Flag transactions with a missing or unattached receipt."""
    receipt = str(
        transaction.get("receipt_attached") or ""
    ).strip().casefold()

    if receipt == "yes":
        return None

    return {
        **get_transaction_details(transaction),
        "rule_id": "MISSING_RECEIPT",
        "rule_name": "Missing Receipt",
        "severity": "Medium",
        "message": "Receipt is marked no or has a blank value.",
    }


def check_duplicate_transactions(transactions: list[dict]) -> list[dict]:
    """Flag transactions sharing the same vendor, date, and amount."""
    seen = {}
    findings = []

    for transaction in transactions:
        vendor = str(transaction.get("vendor") or "").strip().casefold()
        date = str(transaction.get("date") or "").strip()
        amount = transaction.get("amount")

        if not vendor or not date or amount is None:
            continue
        try:
            amount = float(amount)
        except (TypeError, ValueError):
            continue

        key = (vendor, date, amount)

        if key in seen:
            findings.append({
                **get_transaction_details(transaction),
                "rule_id": "POSSIBLE_DUPLICATE",
                "rule_name": "Possible Duplicate Transaction",
                "severity": "Medium",
                "matched_transaction_id": seen[key],
                "message": (
                    "This transaction matches an earlier transaction "
                    "on vendor, date, and amount."
                ),
            })
        else:
            seen[key] = transaction.get("transaction_id")

    return findings


def run_audit(
    transactions: list[dict],
    budget_caps: dict[str, float] | None = None,
) -> dict:
    """Run all six MVP audit rules against a batch of transactions."""
    findings = []

    for transaction in transactions:
        for check in (
            check_missing_data,
            check_approval_threshold,
            check_restricted_vendor,
            check_missing_receipt,
        ):
            finding = check(transaction)
            if finding is not None:
                findings.append(finding)

    findings.extend(check_duplicate_transactions(transactions))
    findings.extend(check_budget_caps(transactions, budget_caps))

    flagged_ids = {
        finding["transaction_id"]
        for finding in findings
        if finding.get("transaction_id") is not None
    }

    return {
        "total_transactions": len(transactions),
        "flagged_transactions": len(flagged_ids),
        "passed_transactions": len(transactions) - len(flagged_ids),
        "findings_count": len(findings),
        "findings": findings,
    }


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

