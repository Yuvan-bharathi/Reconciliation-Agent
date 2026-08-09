from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from matching_engine import ReconciliationEngine
from agent import ReconciliationAgent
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

ai_agent = ReconciliationAgent()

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
    results = engine.results
    txn_row = results[results['transaction_id'] == transaction_id].iloc[0]
    
    # Convert row to dict for the agent
    txn_dict = txn_row.to_dict()
    
    # Call the LLM Agent
    ai_analysis = ai_agent.investigate(txn_dict)
        
    return {
        "transaction_id": transaction_id,
        "lms_amount": txn_row['lms_amount'],
        "bank_amount": txn_row['bank_amount'],
        "ledger_journal_id": txn_row['ledger_journal_id'],
        "ai_analysis": ai_analysis
    }

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
