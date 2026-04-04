import psycopg2

DB_NAME = "finance_db"
DB_USER = "postgres"
DB_PASS = "postgres"
DB_HOST = "localhost"
DB_PORT = "5432"

def run_queries():
    try:
        conn = psycopg2.connect(dbname=DB_NAME, user=DB_USER, password=DB_PASS, host=DB_HOST, port=DB_PORT)
        cursor = conn.cursor()
        
        # Mapping to the seeded account_id
        cursor.execute("SELECT account_id FROM Accounts WHERE user_id = (SELECT user_id FROM Users WHERE username = 'data_user') LIMIT 1")
        account_id = cursor.fetchone()[0]
        print(f"--- Results for User 'data_user' (Account ID {account_id}) ---\n")

        # Query 1: Monthly Total for March 2026
        print("1. Monthly Total (March 2026):")
        cursor.execute("SELECT get_total_expense(%s, 3, 2026)", (account_id,))
        print(f"   Total: ₹{cursor.fetchone()[0]:.2f}\n")

        # Query 2: Spending by Category
        print("2. Spending by Category:")
        cursor.execute("""
            SELECT c.name as category_name, SUM(e.amount) as total_spent
            FROM Expenses e
            JOIN Categories c ON e.category_id = c.category_id
            WHERE e.account_id = %s
            GROUP BY c.name
            ORDER BY total_spent DESC
        """, (account_id,))
        for row in cursor.fetchall():
            print(f"   {row[0]:<15}: ₹{row[1]:.2f}")
        print()

        # Query 3: Budget Status for March
        print("3. Budget Status (March 2026):")
        cursor.execute("""
            SELECT 
                b.budget_month, 
                b.amount AS allowed_budget, 
                get_total_expense(b.account_id, b.budget_month, b.budget_year) AS actual_spent,
                (b.amount - get_total_expense(b.account_id, b.budget_month, b.budget_year)) AS remaining_balance
            FROM Budget b
            WHERE b.account_id = %s AND b.budget_month = 3
        """, (account_id,))
        res = cursor.fetchone()
        if res:
            print(f"   Budget: ₹{res[1]:.2f} | Spent: ₹{res[2]:.2f} | Remaining: ₹{res[3]:.2f}")
        else:
            print("   No budget found for March.")

        cursor.close()
        conn.close()
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    run_queries()
