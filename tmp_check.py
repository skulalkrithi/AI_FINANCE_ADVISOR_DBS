import psycopg2

def run():
    conn = psycopg2.connect(dbname="finance_db", user="postgres", password="postgres", host="localhost", port="5432")
    cur = conn.cursor()
    cur.execute("SELECT * FROM Accounts;")
    for row in cur.fetchall():
        print(row)
    
    cur.execute("SELECT * FROM Expenses WHERE EXTRACT(MONTH FROM expense_date)=3 AND EXTRACT(YEAR FROM expense_date)=2026;")
    print("Expenses in March:")
    for row in cur.fetchall():
        print(row)
        
    cur.close()
    conn.close()

run()
