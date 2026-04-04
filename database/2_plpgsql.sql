DROP FUNCTION IF EXISTS get_total_expense(INT, INT, INT);
DROP PROCEDURE IF EXISTS add_expense(INT, INT, DECIMAL, DATE, TEXT);

-- FUNCTION: Calculate total expenses for an account in a specific month
CREATE OR REPLACE FUNCTION get_total_expense(p_account_id INT, p_month INT, p_year INT)
RETURNS DECIMAL AS $$
DECLARE
    total DECIMAL;
BEGIN
    SELECT COALESCE(SUM(amount), 0) INTO total
    FROM Expenses
    WHERE account_id = p_account_id 
      AND EXTRACT(MONTH FROM expense_date) = p_month 
      AND EXTRACT(YEAR FROM expense_date) = p_year;
    
    RETURN total;
END;
$$ LANGUAGE plpgsql;

-- PROCEDURE: Securely add a new expense
CREATE OR REPLACE PROCEDURE add_expense(
    p_account_id INT,
    p_category_id INT,
    p_amount DECIMAL,
    p_date DATE,
    p_desc TEXT
)
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO Expenses (account_id, category_id, amount, expense_date, description)
    VALUES (p_account_id, p_category_id, p_amount, p_date, p_desc);
END;
$$;

-- TRIGGER & TRIGGER FUNCTION: Create alert if budget is exceeded
CREATE OR REPLACE FUNCTION check_budget_exceed()
RETURNS TRIGGER AS $$
DECLARE
    v_budget DECIMAL;
    v_total_expense DECIMAL;
    v_month INT;
    v_year INT;
BEGIN
    v_month := EXTRACT(MONTH FROM NEW.expense_date);
    v_year := EXTRACT(YEAR FROM NEW.expense_date);

    -- Find the budget for this month
    SELECT amount INTO v_budget FROM Budget 
    WHERE account_id = NEW.account_id AND budget_month = v_month AND budget_year = v_year;

    IF v_budget IS NOT NULL THEN
        -- Evaluate total including the newly inserted row
        SELECT get_total_expense(NEW.account_id, v_month, v_year) INTO v_total_expense;

        IF v_total_expense > v_budget THEN
            INSERT INTO Alerts (account_id, alert_type, message)
            VALUES (NEW.account_id, 'EXCEEDED', 'Budget exceeded');
        ELSIF v_total_expense >= 0.8 * v_budget THEN
            INSERT INTO Alerts (account_id, alert_type, message)
            VALUES (NEW.account_id, 'WARNING', 'You have used 80% of your budget');
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_budget_exceed ON Expenses;
CREATE TRIGGER trigger_budget_exceed
AFTER INSERT OR UPDATE ON Expenses
FOR EACH ROW
EXECUTE FUNCTION check_budget_exceed();
