import psycopg2

def copy_data():
    conn = None
    try:
        conn = psycopg2.connect(dbname="finance_db", user="postgres", password="postgres", host="localhost", port="5432")
        cur = conn.cursor()
        
        source_account = 3
        target_account = 2
        
        # Incomes
        cur.execute("SELECT amount, income_date, source FROM Income WHERE account_id=%s", (source_account,))
        incomes = cur.fetchall()
        for i in incomes:
            cur.execute("INSERT INTO Income (account_id, amount, income_date, source) VALUES (%s, %s, %s, %s)", (target_account, *i))
            
        # Budgets
        cur.execute("SELECT budget_month, budget_year, amount FROM Budget WHERE account_id=%s", (source_account,))
        budgets = cur.fetchall()
        for b in budgets:
            cur.execute("INSERT INTO Budget (account_id, budget_month, budget_year, amount) VALUES (%s, %s, %s, %s) ON CONFLICT DO NOTHING", (target_account, *b))

        # Expenses
        cur.execute("SELECT category_id, amount, expense_date, description FROM Expenses WHERE account_id=%s", (source_account,))
        expenses = cur.fetchall()
        for e in expenses:
            cur.execute("INSERT INTO Expenses (account_id, category_id, amount, expense_date, description) VALUES (%s, %s, %s, %s, %s)", (target_account, *e))
        
        conn.commit()
        print("Successfully copied data from account 3 to account 2!")
    except Exception as e:
        print("Error:", e)
    finally:
        if conn:
            cur.close()
            conn.close()

if __name__ == "__main__":
    copy_data()
