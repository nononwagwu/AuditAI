
from pathlib import Path
from typing import Any

import pandas as pd


TRANSACTION_COLUMNS = {
    "transaction_id",
    "date",
    "vendor",
    "category",
    "amount",
    "receipt_attached",
    "approval_status",
    "approver",
}


class ExcelParserError(ValueError):
    """Raised when an uploaded workbook has an invalid structure."""


def parse_excel(file_path: str | Path) -> dict[str, Any]:
    """Read transactions and budget limits from an AuditAI workbook."""

    try:
        workbook = pd.ExcelFile(file_path)
    except Exception as exc:
        raise ExcelParserError(
            "The uploaded file could not be read as an Excel workbook."
        ) from exc

    required_sheets = {"Transactions", "Budget Summary"}
    missing_sheets = required_sheets - set(workbook.sheet_names)

    if missing_sheets:
        raise ExcelParserError(
            f"Missing required sheet(s): {', '.join(sorted(missing_sheets))}"
        )

    transactions_df = pd.read_excel(workbook, sheet_name="Transactions")
    budgets_df = pd.read_excel(workbook, sheet_name="Budget Summary")

    transactions_df.columns = (
        transactions_df.columns.astype(str).str.strip().str.lower()
    )
    budgets_df.columns = budgets_df.columns.astype(str).str.strip().str.lower()

    missing_columns = TRANSACTION_COLUMNS - set(transactions_df.columns)
    if missing_columns:
        raise ExcelParserError(
            f"Missing transaction column(s): {', '.join(sorted(missing_columns))}"
        )

    if not {"category", "budget_limit"}.issubset(budgets_df.columns):
        raise ExcelParserError(
            "Budget Summary must contain 'category' and 'budget_limit' columns."
        )

    # Convert blank spreadsheet cells to None.
    transactions_df = transactions_df.astype(object).where(
        pd.notna(transactions_df), None
    )
    budgets_df = budgets_df.astype(object).where(
        pd.notna(budgets_df), None
    )

    transactions = transactions_df.to_dict(orient="records")
    budgets = {}

    for row in budgets_df.to_dict(orient="records"):
        category = row["category"]
        limit = row["budget_limit"]

        if category is None or not str(category).strip():
            raise ExcelParserError("Budget Summary contains a blank category.")

        try:
            limit = float(limit)
        except (TypeError, ValueError) as exc:
            raise ExcelParserError(
                f"Invalid budget limit for category '{category}'."
            ) from exc

        if limit < 0:
            raise ExcelParserError(
                f"Budget limit for category '{category}' cannot be negative."
            )

        normalized_category = str(category).strip().lower()
        if normalized_category in budgets:
            raise ExcelParserError(
                f"Duplicate budget category: '{normalized_category}'."
            )

        budgets[normalized_category] = limit

    return {
        "transactions": transactions,
        "budgets": budgets,
    }
