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
            print(f"Error calling LLM: {e}")
            # Fallback mock response in case of API failure
            return {
                "root_cause": "API Error",
                "explanation": f"The AI agent encountered an error while analyzing this transaction. Error: {str(e)}",
                "confidence": 0,
                "recommendation": "Manual investigation required. Please verify API configuration."
            }
