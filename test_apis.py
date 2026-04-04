import requests
import json

BASE_URL = "http://localhost:8000/api"
PARAMS = {
    "account_id": 1,
    "month": 3,
    "year": 2026
}

def test_endpoint(endpoint):
    url = f"{BASE_URL}/{endpoint}/"
    print(f"Testing {url}...")
    try:
        response = requests.get(url, params=PARAMS)
        print(f"Status: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        print("-" * 30)
    except Exception as e:
        print(f"Error: {e}")
        print("-" * 30)

endpoints = [
    "get-financial-summary",
    "category-totals",
    "get-recent-transactions",
    "get-full-expense-table"
]

for ep in endpoints:
    test_endpoint(ep)
