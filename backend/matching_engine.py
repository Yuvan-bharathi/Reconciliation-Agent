import pandas as pd
import numpy as np

class ReconciliationEngine:
    def __init__(self, data_dir="data"):
        self.data_dir = data_dir
        self.lms = None
        self.bank = None
        self.ledger = None
        self.results = None
        self.breaks = []
        
    def load_data(self):
        self.lms = pd.read_csv(f"{self.data_dir}/lms_transactions.csv")
        self.bank = pd.read_csv(f"{self.data_dir}/bank_statements.csv")
        self.ledger = pd.read_csv(f"{self.data_dir}/ledger_entries.csv")
        
    def reconcile(self):
        # Base table is LMS
        results = self.lms.copy()
        
        # 1. Match Bank Transactions
        # Extract TXN ID from bank description (simulating a reference match)
        self.bank['matched_txn_id'] = self.bank['description'].str.extract(r'(TXN-\d+)')
        
        # Group bank by matched_txn_id to detect duplicates
        bank_agg = self.bank.groupby('matched_txn_id').agg(
            bank_amount=('amount', 'sum'),
            bank_count=('amount', 'count'),
            bank_date=('transaction_date', 'first')
        ).reset_index()
        
        results = pd.merge(results, bank_agg, left_on='transaction_id', right_on='matched_txn_id', how='left')
        
        # 2. Match Ledger Transactions
        # For ledger, we'll try to match by amount and date
        # (This is a simplified fuzzy match simulation)
        
        # To avoid joining the same ledger entry multiple times, we'll iterate or do a custom merge.
        # For the hackathon POC, let's do a simple merge on amount and date, and drop duplicates if needed.
        # Wait, a safer way: we can just match row by row for un-matched, but let's do a left merge on (amount, date).
        ledger_dedup = self.ledger.drop_duplicates(subset=['amount', 'posting_date'])
        
        results = pd.merge(results, ledger_dedup[['amount', 'posting_date', 'journal_id']], 
                           left_on=['amount', 'transaction_date'], 
                           right_on=['amount', 'posting_date'], 
                           how='left')
        
        results = results.rename(columns={'journal_id': 'ledger_journal_id', 'amount': 'lms_amount'})
        
        # 3. Determine Status and Confidence
        statuses = []
        confidences = []
        reasons = []
        
        for idx, row in results.iterrows():
            status = "MATCH"
            confidence = 100
            reason = "Auto-reconciled"
            
            # Check Bank
            if pd.isna(row['bank_amount']):
                status = "BREAK"
                confidence = 80
                reason = "Missing in Bank"
            elif row['bank_count'] > 1:
                status = "BREAK"
                confidence = 90
                reason = "Duplicate in Bank"
            elif row['lms_amount'] != row['bank_amount']:
                status = "BREAK"
                confidence = 95
                reason = "Amount Mismatch (Bank)"
                
            # Check Ledger (only if not already broken, or we could have multiple reasons)
            elif pd.isna(row['ledger_journal_id']):
                status = "BREAK"
                confidence = 85
                reason = "Missing in Ledger / Date Mismatch"
                
            statuses.append(status)
            confidences.append(confidence)
            reasons.append(reason)
            
            if status == "BREAK":
                self.breaks.append({
                    "transaction_id": row['transaction_id'],
                    "lms_amount": row['lms_amount'],
                    "bank_amount": row.get('bank_amount', 0),
                    "reason": reason,
                    "confidence": confidence
                })
                
        results['status'] = statuses
        results['confidence'] = confidences
        results['break_reason'] = reasons
        
        # 4. Calculate KPIs (Priority and Aging)
        def get_priority(row):
            if row['status'] == 'MATCH': return 'NONE'
            amt = row['lms_amount']
            if amt > 100000: return 'CRITICAL'
            if amt > 50000: return 'HIGH'
            if amt > 10000: return 'MEDIUM'
            return 'LOW'
        
        results['priority'] = results.apply(get_priority, axis=1)
        
        # Mock 'today' as 2026-08-30 so the mock data (Aug 1 - Aug 28) has age
        results['age_days'] = (pd.to_datetime('2026-08-30') - pd.to_datetime(results['transaction_date'])).dt.days

        
        # Clean up NaNs
        results = results.fillna({
            'bank_amount': 0.0,
            'bank_count': 0,
            'bank_date': '',
            'ledger_journal_id': '',
            'posting_date': ''
        })
        
        self.results = results
        return results

    def get_summary(self):
        if self.results is None:
            return {}
            
        total = len(self.results)
        matched = len(self.results[self.results['status'] == 'MATCH'])
        breaks = total - matched
        auto_recon_pct = round((matched / total) * 100, 1)
        
        manual_hours = breaks * 0.5  # Assume 30 mins saved per break via AI
        
        if breaks > 0:
            avg_age = int(self.results[self.results['status'] == 'BREAK']['age_days'].mean())
        else:
            avg_age = 0
        
        return {
            "total_transactions": total,
            "matched": matched,
            "unmatched": breaks,
            "auto_reconciled_pct": auto_recon_pct,
            "critical_breaks": len(self.results[self.results['priority'] == 'CRITICAL']),
            "high_priority": len(self.results[self.results['priority'] == 'HIGH']),
            "medium_priority": len(self.results[self.results['priority'] == 'MEDIUM']),
            "low_priority": len(self.results[self.results['priority'] == 'LOW']),
            "manual_hours_saved": int(manual_hours),
            "avg_break_age": avg_age
        }

if __name__ == "__main__":
    engine = ReconciliationEngine()
    engine.load_data()
    df = engine.reconcile()
    print(engine.get_summary())
    print(f"Sample breaks: {engine.breaks[:2]}")
