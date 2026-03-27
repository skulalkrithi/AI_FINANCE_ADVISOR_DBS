-- 1. Insert Data (Jan - June 2024)
INSERT INTO Users (username, email, password_hash) 
VALUES ('data_user', 'data_user@example.com', 'hashed_password_123');

INSERT INTO Categories (name) VALUES 
('Food'), ('Transport'), ('Entertainment'), ('Bills'), ('Shopping');

INSERT INTO Income (user_id, amount, income_date, source) VALUES 
-- January
(1, 4500.00, '2024-01-01', 'Salary'),
(1, 500.00, '2024-01-15', 'Freelance'),
-- February
(1, 4500.00, '2024-02-01', 'Salary'),
-- March
(1, 4500.00, '2024-03-01', 'Salary'),
(1, 300.00, '2024-03-20', 'Bonus'),
-- April
(1, 4500.00, '2024-04-01', 'Salary'),
-- May
(1, 4500.00, '2024-05-01', 'Salary'),
(1, 600.00, '2024-05-18', 'Side Project'),
-- June
(1, 4500.00, '2024-06-01', 'Salary');

INSERT INTO Budget (user_id, budget_month, budget_year, amount) VALUES 
(1, 1, 2024, 3000.00),
(1, 2, 2024, 3000.00),
(1, 3, 2024, 3200.00),
(1, 4, 2024, 3000.00),
(1, 5, 2024, 3500.00),
(1, 6, 2024, 3000.00);

INSERT INTO Expenses (user_id, category_id, amount, expense_date, description) VALUES 
-- January (9 expenses)
(1, 4, 150.00, '2024-01-02', 'Electricity Bill'),
(1, 1, 200.50, '2024-01-05', 'Groceries'),
(1, 2, 120.00, '2024-01-08', 'Gas Station'),
(1, 5, 450.00, '2024-01-12', 'New Shoes'),
(1, 1, 180.00, '2024-01-15', 'Dinner Out'),
(1, 3, 110.00, '2024-01-19', 'Movie Tickets'),
(1, 4, 130.00, '2024-01-22', 'Internet Bill'),
(1, 1, 250.75, '2024-01-26', 'Groceries'),
(1, 2, 100.00, '2024-01-29', 'Public Transit Pass'),

-- February (8 expenses)
(1, 4, 145.00, '2024-02-03', 'Electricity Bill'),
(1, 1, 310.00, '2024-02-07', 'Groceries'),
(1, 3, 150.00, '2024-02-10', 'Concert Tickets'),
(1, 2, 115.00, '2024-02-14', 'Gas Station'),
(1, 5, 600.00, '2024-02-17', 'Jacket'),
(1, 1, 190.00, '2024-02-21', 'Groceries'),
(1, 4, 130.00, '2024-02-24', 'Internet Bill'),
(1, 1, 160.00, '2024-02-28', 'Dinner Out'),

-- March (11 expenses)
(1, 4, 155.00, '2024-03-02', 'Electricity Bill'),
(1, 1, 240.00, '2024-03-04', 'Groceries'),
(1, 2, 125.00, '2024-03-08', 'Gas Station'),
(1, 5, 850.00, '2024-03-11', 'New Smartphone'),
(1, 3, 120.00, '2024-03-14', 'Streaming Subscriptions'),
(1, 1, 170.00, '2024-03-16', 'Lunch out'),
(1, 2, 105.00, '2024-03-19', 'Uber Rides'),
(1, 4, 130.00, '2024-03-22', 'Internet Bill'),
(1, 1, 290.00, '2024-03-25', 'Groceries'),
(1, 5, 320.00, '2024-03-28', 'Clothing'),
(1, 3, 140.00, '2024-03-30', 'Game Purchase'),

-- April (10 expenses)
(1, 4, 140.00, '2024-04-02', 'Electricity Bill'),
(1, 1, 210.00, '2024-04-05', 'Groceries'),
(1, 2, 110.00, '2024-04-09', 'Gas Station'),
(1, 3, 200.00, '2024-04-12', 'Theater Tickets'),
(1, 5, 410.00, '2024-04-15', 'Home Decor'),
(1, 1, 195.00, '2024-04-18', 'Dinner Out'),
(1, 4, 130.00, '2024-04-21', 'Internet Bill'),
(1, 2, 160.00, '2024-04-24', 'Train Ticket'),
(1, 1, 260.00, '2024-04-27', 'Groceries'),
(1, 5, 250.00, '2024-04-30', 'Shopping'),

-- May (12 expenses)
(1, 4, 160.00, '2024-05-03', 'Electricity Bill'),
(1, 1, 280.00, '2024-05-06', 'Groceries'),
(1, 2, 130.00, '2024-05-08', 'Gas Station'),
(1, 5, 550.00, '2024-05-11', 'Electronics'),
(1, 1, 175.00, '2024-05-14', 'Lunch out'),
(1, 3, 140.00, '2024-05-16', 'Amusement Park'),
(1, 4, 130.00, '2024-05-19', 'Internet Bill'),
(1, 1, 220.00, '2024-05-21', 'Groceries'),
(1, 2, 115.00, '2024-05-24', 'Uber Rides'),
(1, 5, 380.00, '2024-05-26', 'Clothing'),
(1, 3, 100.00, '2024-05-28', 'Streaming Subscriptions'),
(1, 1, 190.00, '2024-05-31', 'Dinner Out'),

-- June (9 expenses)
(1, 4, 170.00, '2024-06-02', 'Electricity Bill'),
(1, 1, 300.00, '2024-06-05', 'Groceries'),
(1, 2, 125.00, '2024-06-09', 'Gas Station'),
(1, 3, 180.00, '2024-06-13', 'Sports Event'),
(1, 5, 450.00, '2024-06-16', 'Summer Clothes'),
(1, 1, 185.00, '2024-06-20', 'Lunch out'),
(1, 4, 130.00, '2024-06-23', 'Internet Bill'),
(1, 1, 270.00, '2024-06-26', 'Groceries'),
(1, 2, 140.00, '2024-06-29', 'Train Ticket');

-- 2. Call Procedure to Insert Expense
CALL add_expense(1, 1, 150.00, '2024-03-05', 'Groceries');

-- 3. Total monthly spending (Using our function)
SELECT get_total_expense(1, 3, 2024) AS monthly_total;

-- 4. Category-wise spending (JOIN query)
SELECT c.name as category_name, SUM(e.amount) as total_spent
FROM Expenses e
JOIN Categories c ON e.category_id = c.category_id
WHERE e.user_id = 1
GROUP BY c.name
ORDER BY total_spent DESC;

-- 5. Budget vs Actual comparison
SELECT 
    b.budget_month, 
    b.amount AS allowed_budget, 
    get_total_expense(b.user_id, b.budget_month, b.budget_year) AS actual_spent,
    (b.amount - get_total_expense(b.user_id, b.budget_month, b.budget_year)) AS remaining_balance
FROM Budget b
WHERE b.user_id = 1 AND b.budget_month = 3;
