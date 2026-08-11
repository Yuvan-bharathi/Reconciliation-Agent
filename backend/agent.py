import os
import json
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

class ReconciliationAgent:
    def __init__(self):
        # We use the Groq API via the OpenAI Python SDK
        self.client = OpenAI(
            api_key=os.environ.get("GROQ_API_KEY"),
            base_url="https://api.groq.com/openai/v1"
        )
        # Using LLaMA 3.3 70B for highly accurate JSON extraction
        self.model = "llama-3.3-70b-versatile"
        
    def investigate(self, transaction_data: dict) -> dict:
        """
        Sends transaction data to the LLM to analyze the break.
        """
        
        system_prompt = """
        You are a Senior Treasury and Reconciliation Analyst.
        You are tasked with investigating a broken reconciliation (a "break") between an internal Ledger Management System (LMS) and a Bank Statement.
        
        Analyze the provided transaction data and explain why the break occurred and what actions should be taken.
        
        You must respond in valid JSON format matching this schema:
        {
            "root_cause": "A short 2-5 word summary of the issue (e.g., 'Amount Mismatch', 'Missing in Ledger', 'Date Discrepancy')",
            "explanation": "A clear, professional explanation of the discrepancy (max 3 sentences)",
            "confidence": 95,
            "recommendation": "A concise recommended action for the treasury team"
        }
        """
        
        user_prompt = f"""
        Please investigate this transaction break.
        
        Transaction ID: {transaction_data.get('transaction_id')}
        System Flagged Reason: {transaction_data.get('break_reason')}
        
        LMS Record:
        Amount: {transaction_data.get('lms_amount')}
        Date: {transaction_data.get('transaction_date')}
        
        Bank Record:
        Amount: {transaction_data.get('bank_amount')}
        Count: {transaction_data.get('bank_count', 0)}
        
        Ledger Record:
        Journal ID: {transaction_data.get('ledger_journal_id')}
        """
        
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                response_format={ "type": "json_object" },
                temperature=0.2
            )
            
            result_json_str = response.choices[0].message.content
            result = json.loads(result_json_str)
            return result
            
        except Exception as e:
            print(f"Error parsing JSON: {e}")
            return {
                "root_cause": "API Error",
                "explanation": f"The AI agent encountered an error while analyzing this transaction. Error: {str(e)}",
                "recommendation": "Manual investigation required. Please verify API configuration.",
                "confidence": 0
            }

    def analyze_fund_raising(self, data: dict) -> dict:
        prompt = f"""You are an elite Fund-Raising AI Assistant for a Treasury team.
        Analyze this document data pack requirement: {json.dumps(data)}
        Generate a summary of completeness, missing metrics, and a recommendation.
        Return ONLY a JSON object: {{"completeness_summary": "...", "missing_items": ["..."], "recommendation": "..."}}"""
        return self._call_llm(prompt)

    def analyze_cash_flow(self, data: dict) -> dict:
        prompt = f"""You are an elite Treasury Cash Flow AI.
        Analyze this cash flow period: {json.dumps(data)}
        Identify liquidity risks, causes for variance (if any), and recommend actions (e.g. sweep funds, draw down credit).
        Return ONLY a JSON object: {{"risk_level": "High|Medium|Low", "variance_analysis": "...", "recommendation": "..."}}"""
        return self._call_llm(prompt)

    def optimize_cost_of_funds(self, current: dict, alternative: dict) -> dict:
        prompt = f"""You are a Treasury AI optimizing Cost of Funds.
        Current Mix: {json.dumps(current)}
        Alternative Mix: {json.dumps(alternative)}
        Compare the blended cost, refinancing risk, and provide a strategic recommendation.
        Return ONLY a JSON object: {{"savings_analysis": "...", "risk_assessment": "...", "strategic_recommendation": "..."}}"""
        return self._call_llm(prompt)

    def detect_expense_anomaly(self, data: dict) -> dict:
        prompt = f"""You are a Finance AI detecting expense anomalies.
        Analyze this flagged expense: {json.dumps(data)}
        Assess the likelihood of leakage/fraud vs normal variance, and recommend next steps.
        Return ONLY a JSON object: {{"anomaly_score": "0-100", "assessment": "...", "action_plan": "..."}}"""
        return self._call_llm(prompt)

    def forecast_npa(self, data: dict) -> dict:
        prompt = f"""You are a Risk & Provisioning AI.
        Analyze this NPA/ECL forecast data: {json.dumps(data)}
        Summarize the portfolio risk trajectory and the impact on capital planning.
        Return ONLY a JSON object: {{"risk_trajectory": "...", "capital_impact": "...", "mitigation_strategy": "..."}}"""
        return self._call_llm(prompt)

    def draft_investor_report(self, data: dict) -> dict:
        prompt = f"""You are an Investor Relations AI.
        Analyze this financial metric: {json.dumps(data)}
        Generate a professional, polished 2-sentence commentary suitable for a Board Deck or Investor Presentation.
        Return ONLY a JSON object: {{"draft_commentary": "...", "key_highlight": "..."}}"""
        return self._call_llm(prompt)

    def _call_llm(self, prompt: str) -> dict:
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": prompt}],
                temperature=0.1,
                response_format={"type": "json_object"}
            )
            content = response.choices[0].message.content
            return json.loads(content)
        except Exception as e:
            print(f"Error parsing JSON from LLM: {e}")
            return {"error": str(e), "message": "Failed to generate AI response."}
