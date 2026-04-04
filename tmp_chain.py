import psycopg2
conn = psycopg2.connect(dbname='finance_db', user='postgres', password='postgres', host='localhost', port='5432')
cur = conn.cursor()

# Opening Jan (nothing before it)
cur.execute("SELECT COALESCE(SUM(amount),0) FROM Income WHERE account_id=2 AND income_date < '2026-01-01'")
jan_open_inc = float(cur.fetchone()[0])
cur.execute("SELECT COALESCE(SUM(amount),0) FROM Expenses WHERE account_id=2 AND expense_date < '2026-01-01'")
jan_open_exp = float(cur.fetchone()[0])
jan_opening = jan_open_inc - jan_open_exp
print(f"Jan OPENING: {jan_opening}")

cur.execute("SELECT COALESCE(SUM(amount),0) FROM Income WHERE account_id=2 AND EXTRACT(MONTH FROM income_date)=1 AND EXTRACT(YEAR FROM income_date)=2026")
jan_inc = float(cur.fetchone()[0])
cur.execute("SELECT COALESCE(SUM(amount),0) FROM Expenses WHERE account_id=2 AND EXTRACT(MONTH FROM expense_date)=1 AND EXTRACT(YEAR FROM expense_date)=2026")
jan_exp = float(cur.fetchone()[0])
jan_closing = jan_opening + jan_inc - jan_exp
print(f"Jan: income={jan_inc}, expense={jan_exp}, closing={jan_closing}")

# Feb opening = Jan closing
cur.execute("SELECT COALESCE(SUM(amount),0) FROM Income WHERE account_id=2 AND income_date < '2026-02-01'")
feb_open_inc = float(cur.fetchone()[0])
cur.execute("SELECT COALESCE(SUM(amount),0) FROM Expenses WHERE account_id=2 AND expense_date < '2026-02-01'")
feb_open_exp = float(cur.fetchone()[0])
feb_opening = feb_open_inc - feb_open_exp
print(f"Feb OPENING (should equal Jan closing {jan_closing}): {feb_opening}")

# March opening = Feb closing
cur.execute("SELECT COALESCE(SUM(amount),0) FROM Income WHERE account_id=2 AND EXTRACT(MONTH FROM income_date)=2 AND EXTRACT(YEAR FROM income_date)=2026")
feb_inc = float(cur.fetchone()[0])
cur.execute("SELECT COALESCE(SUM(amount),0) FROM Expenses WHERE account_id=2 AND EXTRACT(MONTH FROM expense_date)=2 AND EXTRACT(YEAR FROM expense_date)=2026")
feb_exp = float(cur.fetchone()[0])

cur.execute("SELECT COALESCE(SUM(amount),0) FROM Income WHERE account_id=2 AND income_date < '2026-03-01'")
mar_open_inc = float(cur.fetchone()[0])
cur.execute("SELECT COALESCE(SUM(amount),0) FROM Expenses WHERE account_id=2 AND expense_date < '2026-03-01'")
mar_open_exp = float(cur.fetchone()[0])
mar_opening = mar_open_inc - mar_open_exp
print(f"Feb: income={feb_inc}, expense={feb_exp}")
feb_closing = feb_opening + feb_inc - feb_exp
print(f"Feb CLOSING: {feb_closing}")
print(f"Mar OPENING (should equal Feb closing {feb_closing}): {mar_opening}")

cur.close()
conn.close()
