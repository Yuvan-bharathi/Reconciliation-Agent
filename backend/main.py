from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from matching_engine import ReconciliationEngine
import uvicorn
import json

app = FastAPI(title="Reconciliation Copilot API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

engine = ReconciliationEngine(data_dir="data")
# Load and reconcile on startup for POC purposes
engine.load_data()
engine.reconcile()

@app.get("/")
def read_root():
    return {"message": "Reconciliation Copilot API is running"}

@app.get("/api/summary")
def get_summary():
    return engine.get_summary()

@app.get("/api/breaks")
def get_breaks():
    # Return top 50 breaks for UI
    results = engine.results
    breaks_df = results[results['status'] == 'BREAK'].head(50)
    
    # Convert to JSON serializable list of dicts
    return breaks_df.to_dict(orient='records')

@app.get("/api/transactions")
def get_transactions():
    # Return a mix of matched and breaks for the main table (limit 100 for POC)
    results = engine.results.head(100)
    return results.to_dict(orient='records')

@app.post("/api/agent/investigate/{transaction_id}")
def investigate_break(transaction_id: str):
    # This is a mock of the LLM investigation agent
    # In a real app, this would query an LLM like Gemini or OpenAI with the specific rows
    
    results = engine.results
    txn_row = results[results['transaction_id'] == transaction_id].iloc[0]
    
    reason = txn_row['break_reason']
    
    # Generate a mock AI explanation
    explanation = f"I investigated transaction {transaction_id}. "
    recommendation = ""
    confidence = 90
    
    if reason == "Amount Mismatch (Bank)":
        diff = abs(txn_row['lms_amount'] - txn_row['bank_amount'])
        explanation += f"There is an amount mismatch between the LMS (₹{txn_row['lms_amount']}) and the Bank statement (₹{txn_row['bank_amount']}). The difference is ₹{diff}."
        recommendation = "Review the bank charge or partial payment."
        confidence = 95
    elif reason == "Missing in Ledger / Date Mismatch":
        explanation += f"The transaction exists in LMS and Bank, but I could not find a corresponding entry in the General Ledger for ₹{txn_row['lms_amount']} on {txn_row['transaction_date']}."
        recommendation = "Investigate if the ledger posting was delayed or batched."
        confidence = 88
    elif reason == "Duplicate in Bank":
        explanation += f"I found {txn_row['bank_count']} identical transactions in the bank statement matching this LMS record."
        recommendation = "Verify if the customer was charged twice or if the bank file contains duplicates."
        confidence = 98
    else:
        explanation += f"The system flagged this as '{reason}'."
        recommendation = "Manual review required."
        confidence = 80
        
    return {
        "transaction_id": transaction_id,
        "lms_amount": txn_row['lms_amount'],
        "bank_amount": txn_row['bank_amount'],
        "ledger_journal_id": txn_row['ledger_journal_id'],
        "ai_analysis": {
            "root_cause": reason,
            "explanation": explanation,
            "confidence": confidence,
            "recommendation": recommendation
        }
    }

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
