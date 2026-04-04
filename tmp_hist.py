import urllib.request, json

req = urllib.request.Request("http://localhost:8000/api/balance-history/?account_id=2")
try:
    with urllib.request.urlopen(req) as res:
        data = json.loads(res.read())
        print("STATUS:", data['status'])
        for row in data.get('history', []):
            arrow = " <-- CURRENT" if row['month'] == 3 else ""
            print(f"  {row['month_name']} {row['year']}: open=₹{row['opening_balance']:,.0f}  inc=+₹{row['income']:,.0f}  exp=-₹{row['expense']:,.0f}  close=₹{row['closing_balance']:,.0f}{arrow}")
except Exception as e:
    print("Error:", e)
