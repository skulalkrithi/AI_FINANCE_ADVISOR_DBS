-- 0. Drop existing tables if re-running the script
DROP TABLE IF EXISTS Alerts CASCADE;
DROP TABLE IF EXISTS Budget CASCADE;
DROP TABLE IF EXISTS Expenses CASCADE;
DROP TABLE IF EXISTS Income CASCADE;
DROP TABLE IF EXISTS Categories CASCADE;
DROP TABLE IF EXISTS Taxes CASCADE;
DROP TABLE IF EXISTS Predictions CASCADE;
DROP TABLE IF EXISTS Accounts CASCADE;
DROP TABLE IF EXISTS Users CASCADE;

-- 1. Users Table
CREATE TABLE Users (
    user_id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    account_type VARCHAR(20) DEFAULT 'PERSONAL', -- The user's primary/default profile type
    monthly_fixed_income DECIMAL(10, 2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Accounts Table
CREATE TABLE Accounts (
    account_id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES Users(user_id) ON DELETE CASCADE,
    account_type VARCHAR(20) NOT NULL CHECK (account_type IN ('PERSONAL', 'BUSINESS')),
    account_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Expense Categories
CREATE TABLE Categories (
    category_id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL
);

-- 4. Income Table
CREATE TABLE Income (
    income_id SERIAL PRIMARY KEY,
    account_id INT NOT NULL REFERENCES Accounts(account_id) ON DELETE CASCADE,
    amount DECIMAL(10, 2) NOT NULL CHECK (amount > 0),
    income_date DATE NOT NULL DEFAULT CURRENT_DATE,
    source VARCHAR(100)
);

-- 5. Expenses Table
CREATE TABLE Expenses (
    expense_id SERIAL PRIMARY KEY,
    account_id INT NOT NULL REFERENCES Accounts(account_id) ON DELETE CASCADE,
    category_id INT NOT NULL REFERENCES Categories(category_id) ON DELETE RESTRICT,
    amount DECIMAL(10, 2) NOT NULL CHECK (amount > 0),
    expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
    description TEXT
);

-- 6. Budget Table (One budget per account per month/year)
CREATE TABLE Budget (
    budget_id SERIAL PRIMARY KEY,
    account_id INT NOT NULL REFERENCES Accounts(account_id) ON DELETE CASCADE,
    budget_month INT NOT NULL CHECK (budget_month BETWEEN 1 AND 12),
    budget_year INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL CHECK (amount > 0),
    UNIQUE (account_id, budget_month, budget_year)
);

-- 7. Taxes Table
CREATE TABLE Taxes (
    tax_id SERIAL PRIMARY KEY,
    account_id INT NOT NULL REFERENCES Accounts(account_id) ON DELETE CASCADE,
    month INT NOT NULL CHECK (month BETWEEN 1 AND 12),
    year INT NOT NULL,
    income DECIMAL(10, 2) NOT NULL,
    tax_amount DECIMAL(10, 2) NOT NULL,
    tax_paid BOOLEAN DEFAULT FALSE,
    UNIQUE (account_id, month, year)
);

-- 8. Predictions Table
CREATE TABLE Predictions (
    prediction_id SERIAL PRIMARY KEY,
    account_id INT NOT NULL REFERENCES Accounts(account_id) ON DELETE CASCADE,
    month INT NOT NULL CHECK (month BETWEEN 1 AND 12),
    year INT NOT NULL,
    predicted_expense DECIMAL(10, 2) NOT NULL,
    UNIQUE (account_id, month, year)
);

-- 9. Alerts Table
CREATE TABLE Alerts (
    alert_id SERIAL PRIMARY KEY,
    account_id INT NOT NULL REFERENCES Accounts(account_id) ON DELETE CASCADE,
    alert_type VARCHAR(50) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
