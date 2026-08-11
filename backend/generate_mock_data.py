import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import random
import os

def generate_mock_data(num_records=5000):
    np.random.seed(42)
    random.seed(42)

    base_date = datetime(2026, 8, 1)
    
    # Base generation
    lms_data = []
    bank_data = []
    ledger_data = []
    
    for i in range(num_records):
        txn_id = f"TXN-{10000 + i}"
        amount = round(random.uniform(1000.0, 500000.0), 2)
        date = base_date + timedelta(days=random.randint(0, 30))
        
        # 1. LMS Record
        lms_data.append({
            "transaction_id": txn_id,
            "loan_id": f"L-{random.randint(1000, 9999)}",
            "customer_id": f"C-{random.randint(100, 999)}",
            "transaction_date": date.strftime("%Y-%m-%d"),
            "transaction_type": "Repayment",
            "amount": amount
        })
        
        # Determine if this record should have an anomaly
        anomaly = random.choices(
            ['none', 'amount_mismatch', 'missing_ledger', 'duplicate_bank', 'date_mismatch'],
            weights=[95, 2, 1, 1, 1]
        )[0]
        
        # 2. Bank Record
        bank_amount = amount
        bank_date = date
        if anomaly == 'amount_mismatch' and random.choice([True, False]):
            bank_amount = round(amount + random.uniform(10, 500), 2)
        if anomaly == 'date_mismatch':
            bank_date = date + timedelta(days=random.choice([-1, 1, 2]))
            
        bank_record = {
            "bank_reference": f"BNK-{random.randint(100000, 999999)}",
            "transaction_date": bank_date.strftime("%Y-%m-%d"),
            "value_date": bank_date.strftime("%Y-%m-%d"),
            "description": f"ACH TRANSFER {txn_id}",
            "credit": bank_amount,
            "debit": 0.0,
            "amount": bank_amount,
            "lms_ref": txn_id # helper for generating
        }
        bank_data.append(bank_record)
        
        if anomaly == 'duplicate_bank':
            # Add exactly the same record again
            bank_data.append(bank_record.copy())

        # 3. Ledger Record
        if anomaly != 'missing_ledger':
            ledger_amount = amount
            if anomaly == 'amount_mismatch' and bank_amount == amount: # if bank wasn't mismatched, mismatch ledger
                ledger_amount = round(amount - random.uniform(10, 500), 2)
                
            ledger_data.append({
                "journal_id": f"JE-{50000 + i}",
                "posting_date": date.strftime("%Y-%m-%d"),
                "account": "1001-Cash",
                "debit": ledger_amount,
                "credit": 0.0,
                "amount": ledger_amount,
                "lms_ref": txn_id # helper
            })
            
    # Convert to DataFrames
    df_lms = pd.DataFrame(lms_data)
    df_bank = pd.DataFrame(bank_data)
    df_ledger = pd.DataFrame(ledger_data)
    
    # Shuffle Bank and Ledger to make it realistic
    df_bank = df_bank.sample(frac=1).reset_index(drop=True)
    df_ledger = df_ledger.sample(frac=1).reset_index(drop=True)
    
    # Drop helper columns (we would match on amount/date/descriptions in reality)
    # But for a simpler POC matching engine, we might embed the txn_id in the bank description.
    df_bank = df_bank.drop(columns=['lms_ref'])
    df_ledger = df_ledger.drop(columns=['lms_ref'])
    
    # Save
    data_dir = os.path.join(os.path.dirname(__file__), "data")
    os.makedirs(data_dir, exist_ok=True)
    
    df_lms.to_csv(os.path.join(data_dir, "lms_transactions.csv"), index=False)
    df_bank.to_csv(os.path.join(data_dir, "bank_statements.csv"), index=False)
    df_ledger.to_csv(os.path.join(data_dir, "ledger_entries.csv"), index=False)
    
    print(f"Generated data in {data_dir}")
    print(f"LMS: {len(df_lms)} records")
    print(f"Bank: {len(df_bank)} records")
    print(f"Ledger: {len(df_ledger)} records")
    
    # Generate data for the 6 new agents
    
    # 1. Fund Raising
    df_fund = pd.DataFrame([
        {"id": "FR-001", "documentName": "Q3 2026 Investor Pack", "status": "Drafting", "requiredMetrics": "EBITDA, Net Debt, Liquidity Ratio", "lastUpdated": "2026-08-09", "completeness": 75},
        {"id": "FR-002", "documentName": "Term Loan Renewal Covenants", "status": "Pending Review", "requiredMetrics": "DSCR, Leverage Ratio", "lastUpdated": "2026-08-08", "completeness": 100}
    ])
    df_fund.to_csv(os.path.join(data_dir, "fund_raising.csv"), index=False)
    
    # 2. Cash Flow
    df_cash = pd.DataFrame([
        {"id": "CF-WK1", "period": "Week 1", "expectedInflow": 1200000, "expectedOutflow": 800000, "actualInflow": 1150000, "actualOutflow": 850000, "buffer": 300000},
        {"id": "CF-WK2", "period": "Week 2", "expectedInflow": 1500000, "expectedOutflow": 1200000, "actualInflow": 0, "actualOutflow": 0, "buffer": 300000}
    ])
    df_cash.to_csv(os.path.join(data_dir, "cash_flow.csv"), index=False)
    
    # 3. Cost Optimization
    df_opt = pd.DataFrame([
        {"id": "OPT-1", "scenario": "Current Mix", "termLoansPct": 40, "ncdPct": 30, "securitizationPct": 30, "blendedCost": 8.5},
        {"id": "OPT-2", "scenario": "AI Recommended Mix", "termLoansPct": 30, "ncdPct": 20, "securitizationPct": 50, "blendedCost": 7.8}
    ])
    df_opt.to_csv(os.path.join(data_dir, "cost_optimization.csv"), index=False)
    
    # 4. Expense Anomalies
    df_exp = pd.DataFrame([
        {"id": "EXP-8891", "vendor": "TechSolutions Inc", "branch": "NorthWest", "amount": 45000, "historicalAvg": 12000, "reason": "375% spike vs historical avg", "flagged": True},
        {"id": "EXP-8892", "vendor": "OfficeMax", "branch": "HQ", "amount": 1200, "historicalAvg": 1100, "reason": "Normal variance", "flagged": False}
    ])
    df_exp.to_csv(os.path.join(data_dir, "expense_anomalies.csv"), index=False)
    
    # 5. NPA Forecast
    df_npa = pd.DataFrame([
        {"id": "NPA-Q3", "segment": "Retail", "currentNPA": "2.1%", "forecastedNPA": "2.8%", "eclProvisionReq": 4500000, "status": "Alert"},
        {"id": "NPA-Q3-SME", "segment": "SME", "currentNPA": "4.5%", "forecastedNPA": "4.2%", "eclProvisionReq": 12000000, "status": "Stable"}
    ])
    df_npa.to_csv(os.path.join(data_dir, "npa_forecast.csv"), index=False)
    
    # 6. Investor Reporting
    df_inv = pd.DataFrame([
        {"id": "REP-Q3", "metric": "AUM Growth", "value": "12% YoY", "previousQuarter": "10% YoY", "aiDraft": "AUM grew robustly by 12% YoY, driven by strong retail disbursements in Tier 2 markets."},
        {"id": "REP-Q3-GNPA", "metric": "Gross NPA", "value": "2.4%", "previousQuarter": "2.7%", "aiDraft": "Asset quality improved significantly, with GNPA dropping 30 bps to 2.4%, reflecting tightening collection efficiencies."}
    ])
    df_inv.to_csv(os.path.join(data_dir, "investor_reporting.csv"), index=False)
    
    print("Generated CSVs for all 6 new AI Agents.")

if __name__ == "__main__":
    generate_mock_data()
