import psycopg2

def check_db():
    conn = None
    try:
        conn = psycopg2.connect(
            dbname="finance_db",
            user="postgres",
            password="postgres",
            host="localhost",
            port="5432"
        )
        cur = conn.cursor()
        
        # Check overall count
        cur.execute("SELECT COUNT(*) FROM Expenses")
        total_count = cur.fetchone()[0]
        print(f"Total Expenses Count: {total_count}")
        
        # Check specific month/year
        cur.execute("SELECT COUNT(*) FROM Expenses WHERE EXTRACT(YEAR FROM expense_date) = 2026 AND EXTRACT(MONTH FROM expense_date) = 2")
        feb_2026_count = cur.fetchone()[0]
        print(f"February 2026 Expenses Count: {feb_2026_count}")
        
        # Check users
        cur.execute("SELECT user_id, username FROM Users")
        users = cur.fetchall()
        print(f"Users in DB: {users}")
        
        cur.close()
    except Exception as e:
        print(f"Error: {e}")
    finally:
        if conn:
            conn.close()

if __name__ == "__main__":
    check_db()
