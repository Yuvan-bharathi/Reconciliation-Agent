from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from matching_engine import ReconciliationEngine
from agent import ReconciliationAgent
import uvicorn
import json
import os
import pandas as pd
from typing import Dict, Any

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

@app.get("/api/seed-data")
async def get_seed_data() -> Dict[str, Any]:
    """Reads all generated CSVs and returns them as a single JSON object for Firebase seeding."""
    data_dir = os.path.join(os.path.dirname(__file__), "data")
    
    def safe_read(filename):
        path = os.path.join(data_dir, filename)
        if os.path.exists(path):
            return pd.read_csv(path).fillna("").to_dict(orient="records")
        return []

    # Map the collection names to the CSV files
    return {
        "transactions": get_transactions(),
        "fundRaising": safe_read("fund_raising.csv"),
        "cashFlow": safe_read("cash_flow.csv"),
        "costOptimization": safe_read("cost_optimization.csv"),
        "expenseAnomalies": safe_read("expense_anomalies.csv"),
        "npaForecast": safe_read("npa_forecast.csv"),
        "investorReporting": safe_read("investor_reporting.csv")
    }

@app.post("/api/agent/investigate/{transaction_id}")
def investigate_break(transaction_id: str):
    results = engine.results
    
    match = results[results['transaction_id'] == transaction_id]
    if match.empty:
        raise HTTPException(status_code=404, detail="Transaction not found in break queue")
        
    transaction_data = match.iloc[0].to_dict()
    analysis = ai_agent.investigate(transaction_data)
    
    return {
        "transaction_id": transaction_id,
        "ai_analysis": analysis
    }

@app.post("/api/agent/fund-raising")
async def agent_fund_raising(request: Request):
    data = await request.json()
    return ai_agent.analyze_fund_raising(data)

@app.post("/api/agent/cashflow")
async def agent_cashflow(request: Request):
    data = await request.json()
    return ai_agent.analyze_cash_flow(data)

@app.post("/api/agent/cost-optimization")
async def agent_cost_opt(request: Request):
    data = await request.json()
    return ai_agent.optimize_cost_of_funds(data.get("current", {}), data.get("alternative", {}))

@app.post("/api/agent/expense-anomaly")
async def agent_expense(request: Request):
    data = await request.json()
    return ai_agent.detect_expense_anomaly(data)

@app.post("/api/agent/npa-forecast")
async def agent_npa(request: Request):
    data = await request.json()
    return ai_agent.forecast_npa(data)

@app.post("/api/agent/investor-reporting")
async def agent_investor(request: Request):
    data = await request.json()
    return ai_agent.draft_investor_report(data)

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
