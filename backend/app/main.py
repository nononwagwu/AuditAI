from fastapi import FastAPI

app = FastAPI(
    title="AuditAI API",
    description="Automated financial auditing for student organizations.",
    version="0.1.0",
)


@app.get("/health")
def health_check():
    return {"status": "ok"}
