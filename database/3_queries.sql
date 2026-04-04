INSERT INTO Users (username, email, password_hash) 
VALUES ('data_user', 'data_user@example.com', 'hashed_password_123');

INSERT INTO Accounts (user_id, account_type, account_name)
VALUES (1, 'PERSONAL', 'Main Personal Account');

INSERT INTO Categories (name) VALUES 
('Food'), ('Transport'), ('Entertainment'), ('Bills'), ('Shopping');

INSERT INTO Income (account_id, amount, income_date, source) VALUES 
(1, 55000.00, '2026-01-01', 'Salary'),
(1, 8000.00, '2026-01-18', 'Freelance Project'),
(1, 55000.00, '2026-02-01', 'Salary'),
(1, 55000.00, '2026-03-01', 'Salary'),
(1, 5000.00, '2026-03-20', 'Performance Bonus');

INSERT INTO Budget (account_id, budget_month, budget_year, amount) VALUES 
(1, 1, 2026, 35000.00),
(1, 2, 2026, 34000.00),
(1, 3, 2026, 36000.00);


INSERT INTO Expenses (account_id, category_id, amount, expense_date, description) VALUES 

-- January
(1, 4, 2500.00, '2026-01-02', 'Electricity Bill'),
(1, 4, 1200.00, '2026-01-03', 'Internet Bill'),
(1, 1, 3500.00, '2026-01-05', 'Groceries'),
(1, 2, 1800.00, '2026-01-08', 'Petrol'),
(1, 5, 3200.00, '2026-01-12', 'Clothes Shopping'),
(1, 1, 900.00,  '2026-01-15', 'Dinner Out'),
(1, 3, 700.00,  '2026-01-18', 'Movie'),
(1, 1, 2800.00, '2026-01-22', 'Groceries'),
(1, 2, 1200.00, '2026-01-26', 'Auto/Bus'),
(1, 4, 8000.00, '2026-01-28', 'House Rent'),

-- February
(1, 4, 2400.00, '2026-02-02', 'Electricity Bill'),
(1, 1, 3200.00, '2026-02-05', 'Groceries'),
(1, 2, 1700.00, '2026-02-07', 'Petrol'),
(1, 3, 1500.00, '2026-02-10', 'Concert'),
(1, 5, 2500.00, '2026-02-14', 'Shoes'),
(1, 1, 850.00,  '2026-02-16', 'Dining Out'),
(1, 4, 1200.00, '2026-02-20', 'Internet Bill'),
(1, 1, 2600.00, '2026-02-22', 'Groceries'),
(1, 2, 1100.00, '2026-02-25', 'Auto/Bus'),
(1, 4, 8000.00, '2026-02-28', 'House Rent'),

-- March
(1, 4, 2600.00, '2026-03-02', 'Electricity Bill'),
(1, 1, 3400.00, '2026-03-05', 'Groceries'),
(1, 2, 1800.00, '2026-03-07', 'Petrol'),
(1, 5, 15000.00,'2026-03-10', 'Electronics EMI'),
(1, 3, 1200.00, '2026-03-12', 'OTT Subscriptions'),
(1, 1, 950.00,  '2026-03-15', 'Dinner Out'),
(1, 2, 900.00,  '2026-03-18', 'Uber'),
(1, 4, 1200.00, '2026-03-20', 'Internet Bill'),
(1, 1, 3000.00, '2026-03-23', 'Groceries'),
(1, 5, 2200.00, '2026-03-26', 'Clothing'),
(1, 4, 8000.00, '2026-03-28', 'House Rent');

SELECT c.name as category_name, SUM(e.amount) as total_spent
FROM Expenses e
JOIN Categories c ON e.category_id = c.category_id
WHERE e.account_id = 1
GROUP BY c.name
ORDER BY total_spent DESC;

SELECT 
    b.budget_month, 
    b.amount AS allowed_budget, 
    get_total_expense(b.account_id, b.budget_month, b.budget_year) AS actual_spent,
    (b.amount - get_total_expense(b.account_id, b.budget_month, b.budget_year)) AS remaining_balance
FROM Budget b
WHERE b.account_id = 1 AND b.budget_month = 3;