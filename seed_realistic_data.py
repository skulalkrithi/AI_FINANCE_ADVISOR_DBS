import os
import psycopg2
from django.contrib.auth.hashers import make_password

# Database connection settings
DB_NAME = "finance_db"
DB_USER = "postgres"
DB_PASS = "postgres"
DB_HOST = "localhost"
DB_PORT = "5432"

def seed_data():
    try:
        conn = psycopg2.connect(
            dbname=DB_NAME, user=DB_USER, password=DB_PASS, host=DB_HOST, port=DB_PORT
        )
        cursor = conn.cursor()

        # 1. Categories
        categories = ['Food', 'Transport', 'Entertainment', 'Bills', 'Shopping']
        for cat in categories:
            cursor.execute("INSERT INTO Categories (name) VALUES (%s) ON CONFLICT (name) DO NOTHING", (cat,))
        
        cursor.execute("SELECT name, category_id FROM Categories")
        cat_map = dict(cursor.fetchall())

        # 2. User 'data_user'
        cursor.execute("""
            INSERT INTO Users (username, email, password_hash, account_type, monthly_fixed_income)
            VALUES ('data_user', 'data_user@example.com', 'hashed_password_123', 'PERSONAL', 55000.00)
            ON CONFLICT (username) DO NOTHING
            RETURNING user_id
        """)
        user_row = cursor.fetchone()
        if user_row:
            user_id = user_row[0]
            # Create Account
            cursor.execute("""
                INSERT INTO Accounts (user_id, account_type, account_name)
                VALUES (%s, 'PERSONAL', 'Main Personal Account')
                RETURNING account_id
            """, (user_id,))
            account_id = cursor.fetchone()[0]
        else:
            # Already exists, fetch IDs
            cursor.execute("SELECT user_id FROM Users WHERE username = 'data_user'")
            user_id = cursor.fetchone()[0]
            cursor.execute("SELECT account_id FROM Accounts WHERE user_id = %s LIMIT 1", (user_id,))
            account_id = cursor.fetchone()[0]

        print(f"User ID: {user_id}, Account ID: {account_id}")

        # Clear existing data for this account to avoid duplicates during testing if rerun
        cursor.execute("DELETE FROM Expenses WHERE account_id = %s", (account_id,))
        cursor.execute("DELETE FROM Income WHERE account_id = %s", (account_id,))
        cursor.execute("DELETE FROM Budget WHERE account_id = %s", (account_id,))

        # 3. Income
        income_data = [
            # Jan
            (account_id, 55000.00, '2026-01-01', 'Salary'),
            (account_id, 8000.00, '2026-01-18', 'Freelance Project'),
            # Feb
            (account_id, 55000.00, '2026-02-01', 'Salary'),
            # Mar
            (account_id, 55000.00, '2026-03-01', 'Salary'),
            (account_id, 5000.00, '2026-03-20', 'Performance Bonus')
        ]
        cursor.executemany("INSERT INTO Income (account_id, amount, income_date, source) VALUES (%s, %s, %s, %s)", income_data)

        # 4. Budget
        budget_data = [
            (account_id, 1, 2026, 35000.00),
            (account_id, 2, 2026, 34000.00),
            (account_id, 3, 2026, 36000.00)
        ]
        cursor.executemany("INSERT INTO Budget (account_id, budget_month, budget_year, amount) VALUES (%s, %s, %s, %s)", budget_data)

        # 5. Expenses (Mapped Categories)
        id_map = {
            1: cat_map['Food'],
            2: cat_map['Transport'],
            3: cat_map['Entertainment'],
            4: cat_map['Bills'],
            5: cat_map['Shopping']
        }

        expenses_data = [
            # Jan
            (account_id, id_map[4], 2500.00, '2026-01-02', 'Electricity Bill'),
            (account_id, id_map[4], 1200.00, '2026-01-03', 'Internet Bill'),
            (account_id, id_map[1], 3500.00, '2026-01-05', 'Groceries'),
            (account_id, id_map[2], 1800.00, '2026-01-08', 'Petrol'),
            (account_id, id_map[5], 3200.00, '2026-01-12', 'Clothes Shopping'),
            (account_id, id_map[1], 900.00,  '2026-01-15', 'Dinner Out'),
            (account_id, id_map[3], 700.00,  '2026-01-18', 'Movie'),
            (account_id, id_map[1], 2800.00, '2026-01-22', 'Groceries'),
            (account_id, id_map[2], 1200.00, '2026-01-26', 'Auto/Bus'),
            (account_id, id_map[4], 8000.00, '2026-01-28', 'House Rent'),
            # Feb
            (account_id, id_map[4], 2400.00, '2026-02-02', 'Electricity Bill'),
            (account_id, id_map[1], 3200.00, '2026-02-05', 'Groceries'),
            (account_id, id_map[2], 1700.00, '2026-02-07', 'Petrol'),
            (account_id, id_map[3], 1500.00, '2026-02-10', 'Concert'),
            (account_id, id_map[5], 2500.00, '2026-02-14', 'Shoes'),
            (account_id, id_map[1], 850.00,  '2026-02-16', 'Dining Out'),
            (account_id, id_map[4], 1200.00, '2026-02-20', 'Internet Bill'),
            (account_id, id_map[1], 2600.00, '2026-02-22', 'Groceries'),
            (account_id, id_map[2], 1100.00, '2026-02-25', 'Auto/Bus'),
            (account_id, id_map[4], 8000.00, '2026-02-28', 'House Rent'),
            # Mar
            (account_id, id_map[4], 2600.00, '2026-03-02', 'Electricity Bill'),
            (account_id, id_map[1], 3400.00, '2026-03-05', 'Groceries'),
            (account_id, id_map[2], 1800.00, '2026-03-07', 'Petrol'),
            (account_id, id_map[5], 15000.00,'2026-03-10', 'New Phone EMI / Electronics'),
            (account_id, id_map[3], 1200.00, '2026-03-12', 'OTT Subscriptions'),
            (account_id, id_map[1], 950.00,  '2026-03-15', 'Dinner Out'),
            (account_id, id_map[2], 900.00,  '2026-03-18', 'Uber'),
            (account_id, id_map[4], 1200.00, '2026-03-20', 'Internet Bill'),
            (account_id, id_map[1], 3000.00, '2026-03-23', 'Groceries'),
            (account_id, id_map[5], 2200.00, '2026-03-26', 'Clothing'),
            (account_id, id_map[4], 8000.00, '2026-03-28', 'House Rent')
        ]
        cursor.executemany("INSERT INTO Expenses (account_id, category_id, amount, expense_date, description) VALUES (%s, %s, %s, %s, %s)", expenses_data)
        
        # Specific procedure call
        cursor.execute("CALL add_expense(%s, %s, %s, %s, %s)", (account_id, id_map[1], 500.00, '2026-03-08', 'Groceries'))

        conn.commit()
        print("Data seeded successfully!")

    except Exception as e:
        print(f"Error seeding data: {e}")
    finally:
        if 'conn' in locals():
            cursor.close()
            conn.close()

if __name__ == "__main__":
    seed_data()
