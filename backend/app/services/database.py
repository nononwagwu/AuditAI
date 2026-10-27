
import sqlite3
from pathlib import Path
import json
import uuid
from datetime import datetime, timezone

DATABASE_PATH = Path(__file__).resolve().parents[2] / "auditai.db"


def get_connection():
    """Open a connection to the AuditAI SQLite database."""
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def init_db():
    """Create the audits table if it does not exist."""
    with get_connection() as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS audits (
                audit_id TEXT PRIMARY KEY,
                created_at TEXT NOT NULL,
                summary_json TEXT NOT NULL,
                transactions_json TEXT NOT NULL,
                findings_json TEXT NOT NULL
            )
        """)



def save_audit(audit_result, transactions):
    """Save an audit result and its source transactions."""
    audit_id = str(uuid.uuid4())
    created_at = datetime.now(timezone.utc).isoformat()

    summary = {
        "total_transactions": audit_result["total_transactions"],
        "flagged_transactions": audit_result["flagged_transactions"],
        "passed_transactions": audit_result["passed_transactions"],
        "findings_count": audit_result["findings_count"],
    }

    findings = audit_result["findings"]

    with get_connection() as connection:
        connection.execute(
            """
            INSERT INTO audits (
                audit_id,
                created_at,
                summary_json,
                transactions_json,
                findings_json
            )
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                audit_id,
                created_at,
                json.dumps(summary),
                json.dumps(transactions, default=str),
                json.dumps(findings, default=str),
            ),
        )

    return audit_id


def get_audit(audit_id):
    """Retrieve a saved audit by its ID."""
    with get_connection() as connection:
        row = connection.execute(
            "SELECT * FROM audits WHERE audit_id = ?",
            (audit_id,),
        ).fetchone()

    if row is None:
        return None

    return {
        "audit_id": row["audit_id"],
        "created_at": row["created_at"],
        "summary": json.loads(row["summary_json"]),
        "transactions": json.loads(row["transactions_json"]),
        "findings": json.loads(row["findings_json"]),
    }
def set_database_path(path):
    """Set the database file path."""
    global DATABASE_PATH
    DATABASE_PATH = Path(path)