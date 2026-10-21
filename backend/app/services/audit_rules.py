REQUIRED_FIELDS = [
    "transaction_id",
    "date",
    "vendor",
    "category",
    "amount",
    "receipt_attached",
    "approval_status",
]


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
        "rule_id": "MISSING_DATA",
        "rule_name": "Missing Data",
        "severity": "Medium",
        "message": "Required transaction fields are missing.",
        "fields": missing_fields,
    }