
from pathlib import Path
from tempfile import NamedTemporaryFile

from fastapi import FastAPI, File, HTTPException, UploadFile

from app.services.audit_rules import run_audit
from app.services.excel_parser import ExcelParserError, parse_excel
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.services.database import init_db, save_audit, get_audit

@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="AuditAI API",
    description="Automated financial auditing for student organizations.",
    version="0.1.0",
    lifespan=lifespan,
)




app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.post("/audit")
def audit_transactions(request: dict):
    """Audit transaction data submitted as JSON."""
    transactions = request.get("transactions")

    if not isinstance(transactions, list) or not transactions:
        raise HTTPException(
            status_code=400,
            detail="'transactions' must be a non-empty list.",
        )

    return run_audit(transactions)


@app.post("/audit/upload")
async def upload_and_audit(file: UploadFile = File(...)):
    """Parse an Excel workbook and audit its transactions and budgets."""

    filename = file.filename or ""

    if Path(filename).suffix.lower() != ".xlsx":
        raise HTTPException(
            status_code=400,
            detail="Upload an Excel .xlsx file.",
        )

    temp_path = None

    try:
        content = await file.read()

        if not content:
            raise HTTPException(
                status_code=400,
                detail="The uploaded file is empty.",
            )

        # Save temporarily so the existing parser can read the workbook.
        with NamedTemporaryFile(suffix=".xlsx", delete=False) as temp_file:
            temp_file.write(content)
            temp_path = Path(temp_file.name)

        data = parse_excel(temp_path)

        if not data["transactions"]:
            raise HTTPException(
                status_code=400,
                detail="The workbook contains no transactions.",
            )

        audit_result = run_audit(
            data["transactions"],
            budget_caps=data["budgets"],
        )

        audit_id = save_audit(
            audit_result,
            data["transactions"],
        )

        return {
            **audit_result,
            "audit_id": audit_id,
        }

    except ExcelParserError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    finally:
        await file.close()
        if temp_path is not None:
            temp_path.unlink(missing_ok=True)

@app.get("/audit/{audit_id}")
def retrieve_audit(audit_id: str):
    """Retrieve a saved audit by its ID."""

    audit = get_audit(audit_id)

    if audit is None:
        raise HTTPException(
            status_code=404,
            detail="Audit not found.",
        )

    return audit