# AI-Driven Personal Finance Advisor

This repository contains a full-stack DBMS project designed for managing personal finances, tracking budgets, generating triggers for budget limits, and predicting future expenses simply.

## 📂 Project Structure
- `database/`: Contains raw SQL DDL, PL/pgSQL procedures, functions, triggers, and DML queries.
- `backend/`: Django project exposing REST APIs and directly operating DBMS transactions using `psycopg2`.
- `frontend/`: React + Vite application pointing to the Django REST backend.
- `java_client/`: A standalone Java JDBC program connecting to the PostgreSQL database.

## 🚀 Setup Instructions

### 1. Database Start
1. Create a PostgreSQL database called `finance_db`.
2. Run `database/1_schema.sql` to build the required tables.
3. Run `database/2_plpgsql.sql` to create functions, procedures, and triggers.
4. Run `database/3_queries.sql` to insert dummy data and test queries.

### 2. Backend
1. Go into the `backend/` directory.
2. Install Python dependencies: `pip install -r requirements.txt`.
3. Update `finance_project/settings.py` with your PostgreSQL username/password.
4. Run the server: `python manage.py runserver 8000`.

### 3. Frontend
1. Go into the `frontend/` directory.
2. Install dependencies: `npm install`.
3. Start Vite dev server: `npm run dev`.

### 4. Java Client
1. CD into `java_client/`.
2. Ensure you have the PostgreSQL JDBC Driver (`postgresql-42.x.x.jar`) inside the same directory or within your classpath.
3. Compile: `javac -cp ".;postgresql-42.3.8.jar" ExpenseClient.java` (Adjust JAR name based on what you downloaded).
4. Run: `java -cp ".;postgresql-42.3.8.jar" ExpenseClient`
