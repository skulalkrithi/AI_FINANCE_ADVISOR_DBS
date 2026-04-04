import urllib.request
import json
import traceback

try:
    req = urllib.request.Request("http://localhost:8000/api/dashboard-summary/?account_id=2&month=3&year=2026")
    with urllib.request.urlopen(req) as res:
        print("Status:", res.status)
        print("Response:", json.loads(res.read()))
except Exception as e:
    print("Error:", e)
