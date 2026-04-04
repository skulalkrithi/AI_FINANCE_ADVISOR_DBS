import psycopg2
import re

def apply_sql(filename):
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
        
        # 1. Wipe old data
        print("Wiping existing financial data...")
        cur.execute("TRUNCATE TABLE Income, Expenses, Budget, Alerts RESTART IDENTITY CASCADE;")
        
        # 2. Read SQL file
        with open(filename, 'r', encoding='utf-8') as f:
            sql_content = f.read()
            
        # 3. Clean and split SQL commands
        # Removing comments and splitting by semicolon
        sql_content = re.sub(r'--.*', '', sql_content)
        commands = sql_content.split(';')
        
        # 4. Execute commands
        for command in commands:
            cmd = command.strip()
            if not cmd:
                continue
            try:
                cur.execute(cmd)
                print(f"Executed: {cmd[:50]}...")
            except psycopg2.errors.UniqueViolation:
                conn.rollback()
                print(f"Skipping command (UniqueViolation): {cmd[:50]}...")
            except Exception as e:
                conn.rollback()
                print(f"Error executing command: {e}\nCommand: {cmd[:100]}...")
            else:
                conn.commit()
                
        cur.close()
        print("SQL application complete.")
    except Exception as e:
        print(f"Fatal Error: {e}")
    finally:
        if conn:
            conn.close()

if __name__ == "__main__":
    apply_sql("database/3_queries.sql")
