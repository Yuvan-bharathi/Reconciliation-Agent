import os
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

client = OpenAI(
    api_key=os.environ.get("OPENCODE_API_KEY"),
    base_url="https://api.opencode.ai/api/v1"
)

try:
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": "Hello"}]
    )
    print("RESPONSE TYPE:", type(response))
    print("RESPONSE:", response)
except Exception as e:
    print("ERROR:", type(e), e)
