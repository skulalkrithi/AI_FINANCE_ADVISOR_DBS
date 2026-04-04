from django.db import connection
from django.http import JsonResponse
import json
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth.hashers import make_password, check_password
from .ml_model import predict_next_month

@csrf_exempt
def register_api(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            username = data['username']
            email = data['email']
            raw_password = data['password']
            account_type = data.get('account_type', 'PERSONAL')
            monthly_income = data.get('monthly_fixed_income', 0)
            
            hashed_pwd = make_password(raw_password)
            
            with connection.cursor() as cursor:
                # Insert User
                cursor.execute("""
                    INSERT INTO Users (username, email, password_hash, account_type, monthly_fixed_income)
                    VALUES (%s, %s, %s, %s, %s) RETURNING user_id
                """, [username, email, hashed_pwd, account_type, monthly_income])
                user_id = cursor.fetchone()[0]
                
                # Insert Default Account
                account_name = f"{username}'s {account_type} Account"
                cursor.execute("""
                    INSERT INTO Accounts (user_id, account_type, account_name)
                    VALUES (%s, %s, %s) RETURNING account_id
                """, [user_id, account_type, account_name])
                
            return JsonResponse({'status': 'success', 'message': 'User registered successfully'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

@csrf_exempt
def login_api(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            username = data['username']  # or email
            raw_password = data['password']
            
            with connection.cursor() as cursor:
                # Find user by username or email
                cursor.execute("""
                    SELECT user_id, username, password_hash, account_type 
                    FROM Users 
                    WHERE username = %s OR email = %s
                """, [username, username])
                user_row = cursor.fetchone()
                
                if not user_row:
                    return JsonResponse({'status': 'error', 'message': 'Invalid credentials'}, status=401)
                
                user_id, fetched_username, hashed_pwd, account_type = user_row
                
                if check_password(raw_password, hashed_pwd):
                    # Fetch their accounts
                    cursor.execute("SELECT account_id, account_name, account_type FROM Accounts WHERE user_id = %s", [user_id])
                    accounts = [{'account_id': r[0], 'account_name': r[1], 'account_type': r[2]} for r in cursor.fetchall()]
                    
                    return JsonResponse({
                        'status': 'success', 
                        'user_id': user_id, 
                        'username': fetched_username,
                        'accounts': accounts
                    })
                else:
                    return JsonResponse({'status': 'error', 'message': 'Invalid credentials'}, status=401)
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

def get_params(request):
    """Helper to get account_id, month, and year from request."""
    # Ensure we use account_id instead of user_id
    account_id = request.GET.get('account_id')
    if not account_id:
        account_id = 1  # Fallback only if completely missing, though frontend should pass it
        
    month_raw = request.GET.get('month', '3')
    year_raw = request.GET.get('year', '2026')
    
    # Detect 'all'
    month = int(month_raw) if (month_raw and month_raw.isdigit()) else None
    year = int(year_raw) if (year_raw and year_raw.isdigit()) else None
    
    print(f"[API Request] account_id={account_id}, month={month}, year={year}")
    return int(account_id), month, year

@csrf_exempt
def add_expense_api(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        try:
            acc_id = data.get('account_id')
            if not acc_id:
                raise Exception("account_id is required")
            with connection.cursor() as cursor:
                cursor.execute("CALL add_expense(%s, %s, %s, %s, %s)", [
                    acc_id, data['category_id'], data['amount'], 
                    data['date'], data['description']
                ])
            return JsonResponse({'status': 'success', 'message': 'Expense stored.'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

@csrf_exempt
def add_income_api(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        try:
            acc_id = data.get('account_id')
            if not acc_id:
                raise Exception("account_id is required")
            with connection.cursor() as cursor:
                cursor.execute("INSERT INTO Income (account_id, amount, income_date, source) VALUES (%s, %s, %s, %s)", [
                    acc_id, data['amount'], data['date'], data['source']
                ])
            return JsonResponse({'status': 'success', 'message': 'Income added.'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

@csrf_exempt
def set_budget_api(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        try:
            acc_id = data.get('account_id')
            if not acc_id:
                raise Exception("account_id is required")
            with connection.cursor() as cursor:
                cursor.execute("""
                    INSERT INTO Budget (account_id, budget_month, budget_year, amount) 
                    VALUES (%s, %s, %s, %s)
                    ON CONFLICT (account_id, budget_month, budget_year) 
                    DO UPDATE SET amount = EXCLUDED.amount
                """, [acc_id, data['month'], data['year'], data['amount']])
            return JsonResponse({'status': 'success', 'message': 'Budget set.'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

def get_expenses_list_api(request):
    acc_id, month, year = get_params(request)
    try:
        query = """
            SELECT e.expense_id, e.amount, e.expense_date, e.description, c.name 
            FROM Expenses e
            JOIN Categories c ON e.category_id = c.category_id
            WHERE e.account_id = %s
        """
        params = [acc_id]
        if month:
            query += " AND EXTRACT(MONTH FROM e.expense_date) = %s"
            params.append(month)
        if year:
            query += " AND EXTRACT(YEAR FROM e.expense_date) = %s"
            params.append(year)
        query += " ORDER BY e.expense_date DESC"

        with connection.cursor() as cursor:
            cursor.execute(query, params)
            expenses = [{
                'expense_id': row[0], 'amount': float(row[1]), 
                'expense_date': str(row[2]), 'description': row[3], 'category_name': row[4]
            } for row in cursor.fetchall()]
        return JsonResponse({'status': 'success', 'expenses': expenses})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

def get_income_list_api(request):
    acc_id, month, year = get_params(request)
    try:
        query = "SELECT income_id, amount, income_date, source FROM Income WHERE account_id = %s"
        params = [acc_id]
        if month:
            query += " AND EXTRACT(MONTH FROM income_date) = %s"
            params.append(month)
        if year:
            query += " AND EXTRACT(YEAR FROM income_date) = %s"
            params.append(year)
        query += " ORDER BY income_date DESC"

        with connection.cursor() as cursor:
            cursor.execute(query, params)
            income = [{
                'income_id': row[0], 'amount': float(row[1]), 
                'income_date': str(row[2]), 'source': row[3]
            } for row in cursor.fetchall()]
        return JsonResponse({'status': 'success', 'income': income})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

# REPLACED BY get_category_totals_api below

def get_monthly_total_api(request):
    acc_id, month, year = get_params(request)
    try:
        query = "SELECT SUM(amount) FROM Expenses WHERE account_id = %s"
        params = [acc_id]
        if month:
            query += " AND EXTRACT(MONTH FROM expense_date) = %s"
            params.append(month)
        if year:
            query += " AND EXTRACT(YEAR FROM expense_date) = %s"
            params.append(year)
        
        with connection.cursor() as cursor:
            cursor.execute(query, params)
            total = cursor.fetchone()[0] or 0
        return JsonResponse({'status': 'success', 'monthly_total': float(total)})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

def get_financial_summary_api(request):
    acc_id, month, year = get_params(request)
    try:
        with connection.cursor() as cursor:
            opening_balance = 0.0
            if month is not None and year is not None:
                date_str = f"{year}-{month:02d}-01"
                cursor.execute("SELECT COALESCE(SUM(amount), 0) FROM Income WHERE account_id = %s AND income_date < %s", [acc_id, date_str])
                past_inc = float(cursor.fetchone()[0] or 0)
                cursor.execute("SELECT COALESCE(SUM(amount), 0) FROM Expenses WHERE account_id = %s AND expense_date < %s", [acc_id, date_str])
                past_exp = float(cursor.fetchone()[0] or 0)
                opening_balance = past_inc - past_exp

            # 1. Total Expense
            if month is not None and year is not None:
                cursor.execute("SELECT get_total_expense(%s, %s, %s)", [acc_id, month, year])
            else:
                q_exp = "SELECT COALESCE(SUM(amount),0) FROM Expenses WHERE account_id = %s"
                p_exp = [acc_id]
                if month: q_exp += " AND EXTRACT(MONTH FROM expense_date) = %s"; p_exp.append(month)
                if year: q_exp += " AND EXTRACT(YEAR FROM expense_date) = %s"; p_exp.append(year)
                cursor.execute(q_exp, p_exp)
            total_expense = float(cursor.fetchone()[0] or 0)

            # 2. Total Income
            q_inc = "SELECT COALESCE(SUM(amount),0) FROM Income WHERE account_id = %s"
            p_inc = [acc_id]
            if month: q_inc += " AND EXTRACT(MONTH FROM income_date) = %s"; p_inc.append(month)
            if year: q_inc += " AND EXTRACT(YEAR FROM income_date) = %s"; p_inc.append(year)
            cursor.execute(q_inc, p_inc)
            total_income = float(cursor.fetchone()[0] or 0)

            # 3. Budget
            q_bud = "SELECT COALESCE(SUM(amount),0) FROM Budget WHERE account_id = %s"
            p_bud = [acc_id]
            if month: q_bud += " AND budget_month = %s"; p_bud.append(month)
            if year: q_bud += " AND budget_year = %s"; p_bud.append(year)
            cursor.execute(q_bud, p_bud)
            budget = float(cursor.fetchone()[0] or 0)

        # Financial Calculations
        remaining_budget = budget - total_expense
        remaining_balance = opening_balance + total_income - total_expense
        budget_used_percent = (total_expense / budget * 100) if budget > 0 else 0
        safety_score = ((total_income - total_expense) / total_income * 100) if total_income > 0 else 0

        # Debug Logging
        print("--- Financial Summary Debug ---")
        print("Opening Balance:", opening_balance)
        print("Total Expense:", total_expense)
        print("Total Income:", total_income)
        print("Budget:", budget)
        print("Remaining Budget:", remaining_budget)
        print("-------------------------------")

        return JsonResponse({
            'status': 'success',
            'opening_balance': opening_balance,
            'total_income': total_income,
            'total_expense': total_expense,
            'budget': budget,
            'remaining_budget': remaining_budget,
            'remaining_balance': remaining_balance,
            'safety_score': safety_score,
            'budget_used_percent': budget_used_percent
        })
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

def get_category_totals_api(request):
    acc_id, month, year = get_params(request)
    try:
        query = """
            SELECT c.name, SUM(e.amount)
            FROM Expenses e
            JOIN Categories c ON e.category_id = c.category_id
            WHERE e.account_id = %s
        """
        params = [acc_id]
        if month:
            query += " AND EXTRACT(MONTH FROM e.expense_date) = %s"
            params.append(month)
        if year:
            query += " AND EXTRACT(YEAR FROM e.expense_date) = %s"
            params.append(year)
        query += " GROUP BY c.name"
        
        with connection.cursor() as cursor:
            cursor.execute(query, params)
            totals = [{'name': row[0], 'total_spent': float(row[1])} for row in cursor.fetchall()]
        return JsonResponse({'status': 'success', 'category_totals': totals})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

def get_recent_transactions_api(request):
    acc_id, _, _ = get_params(request)
    try:
        query = """
            SELECT expense_date, amount, description
            FROM Expenses
            WHERE account_id = %s
            ORDER BY expense_date DESC
            LIMIT 5
        """
        with connection.cursor() as cursor:
            cursor.execute(query, [acc_id])
            recent = [{
                'expense_date': str(row[0]), 
                'amount': float(row[1]), 
                'description': row[2]
            } for row in cursor.fetchall()]
        return JsonResponse({'status': 'success', 'recent': recent})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

def get_full_expense_table_api(request):
    acc_id, month, year = get_params(request)
    try:
        query = """
            SELECT e.expense_id, e.expense_date, e.amount, e.description, c.name 
            FROM Expenses e
            JOIN Categories c ON e.category_id = c.category_id
            WHERE e.account_id = %s
        """
        params = [acc_id]
        if month:
            query += " AND EXTRACT(MONTH FROM e.expense_date) = %s"
            params.append(month)
        if year:
            query += " AND EXTRACT(YEAR FROM e.expense_date) = %s"
            params.append(year)
        query += " ORDER BY e.expense_date DESC"
        
        with connection.cursor() as cursor:
            cursor.execute(query, params)
            expenses = [{
                'expense_id': row[0], 'expense_date': str(row[1]), 
                'amount': float(row[2]), 'description': row[3], 'category_name': row[4]
            } for row in cursor.fetchall()]
        return JsonResponse({'status': 'success', 'expenses': expenses})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

@csrf_exempt
def delete_expense_api(request, expense_id):
    if request.method == 'DELETE':
        try:
            with connection.cursor() as cursor:
                cursor.execute("DELETE FROM Expenses WHERE expense_id = %s", [expense_id])
            return JsonResponse({'status': 'success'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

@csrf_exempt
def delete_income_api(request, income_id):
    if request.method == 'DELETE':
        try:
            with connection.cursor() as cursor:
                cursor.execute("DELETE FROM Income WHERE income_id = %s", [income_id])
            return JsonResponse({'status': 'success'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

def get_categories_api(request):
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT category_id, name FROM Categories")
            categories = [{'category_id': row[0], 'name': row[1]} for row in cursor.fetchall()]
        print(f"[API Response] get_categories: found {len(categories)} categories")
        return JsonResponse({'status': 'success', 'categories': categories})
    except Exception as e:
        print(f"[API Error] get_categories: {str(e)}")
        return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

def get_balance_history_api(request):
    """
    Returns a running chain of opening balance, income, expense, and closing balance
    for every distinct (year, month) that has any income or expense for this account.
    Opening balance of each month = closing balance of the previous month.
    Because it is computed live from raw Income/Expenses rows, any change to any past
    transaction immediately recalculates the entire chain.
    """
    acc_id, _, _ = get_params(request)
    try:
        with connection.cursor() as cursor:
            # Get all distinct months that have any activity
            cursor.execute("""
                SELECT yr, mo FROM (
                    SELECT EXTRACT(YEAR FROM income_date)::INT  as yr, EXTRACT(MONTH FROM income_date)::INT  as mo FROM Income   WHERE account_id = %s
                    UNION
                    SELECT EXTRACT(YEAR FROM expense_date)::INT as yr, EXTRACT(MONTH FROM expense_date)::INT as mo FROM Expenses WHERE account_id = %s
                ) t ORDER BY yr, mo
            """, [acc_id, acc_id])
            months = cursor.fetchall()  # list of (year, month)

        result = []
        for (yr, mo) in months:
            date_str = f"{yr}-{mo:02d}-01"
            with connection.cursor() as cursor:
                # Opening = cumulative net before the first day of this month
                cursor.execute("SELECT COALESCE(SUM(amount), 0) FROM Income   WHERE account_id = %s AND income_date   < %s", [acc_id, date_str])
                past_inc = float(cursor.fetchone()[0] or 0)
                cursor.execute("SELECT COALESCE(SUM(amount), 0) FROM Expenses WHERE account_id = %s AND expense_date < %s", [acc_id, date_str])
                past_exp = float(cursor.fetchone()[0] or 0)
                opening = past_inc - past_exp

                # This month's totals
                cursor.execute("SELECT get_total_expense(%s, %s, %s)", [acc_id, mo, yr])
                month_exp = float(cursor.fetchone()[0] or 0)

                cursor.execute("""
                    SELECT COALESCE(SUM(amount), 0) FROM Income
                    WHERE account_id = %s
                      AND EXTRACT(MONTH FROM income_date) = %s
                      AND EXTRACT(YEAR FROM income_date) = %s
                """, [acc_id, mo, yr])
                month_inc = float(cursor.fetchone()[0] or 0)

            closing = opening + month_inc - month_exp
            import calendar
            result.append({
                'year': yr,
                'month': mo,
                'month_name': calendar.month_name[mo][:3],
                'opening_balance': opening,
                'income': month_inc,
                'expense': month_exp,
                'closing_balance': closing,
            })

        return JsonResponse({'status': 'success', 'history': result})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

def get_alerts_list_api(request):
    acc_id, _, _ = get_params(request)
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT message, created_at FROM Alerts WHERE account_id = %s AND is_read = FALSE ORDER BY created_at DESC", [acc_id])
            alerts = [{'message': row[0], 'date': row[1]} for row in cursor.fetchall()]
        return JsonResponse({'alerts': alerts})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

def predict_future_expense_api(request):
    acc_id, _, _ = get_params(request)
    try:
        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT EXTRACT(MONTH FROM expense_date), SUM(amount)
                FROM Expenses WHERE account_id = %s GROUP BY EXTRACT(MONTH FROM expense_date) ORDER BY 1
            """, [acc_id])
            data = cursor.fetchall()
        prediction = predict_next_month(data)
        return JsonResponse({"predicted_next_month_expense": prediction})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

def get_dashboard_summary_api(request):
    acc_id, month, year = get_params(request)
    try:
        summary_res = get_financial_summary_api(request)
        data = json.loads(summary_res.content)
        
        with connection.cursor() as cursor:
            cursor.execute("SELECT predicted_amount FROM Predictions WHERE account_id = %s ORDER BY prediction_id DESC LIMIT 1", [acc_id])
            row = cursor.fetchone()
            predicted_expense = row[0] if row else 0

        data['predicted_expense'] = float(predicted_expense)
        return JsonResponse(data)
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

def get_category_spending_api(request):
    acc_id, month, year = get_params(request)
    try:
        res = get_category_totals_api(request)
        data = json.loads(res.content)
        spending = [{'name': item['name'], 'value': item['total_spent']} for item in data.get('category_totals', [])]
        return JsonResponse({'spending': spending})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

def get_spending_trend_api(request):
    acc_id, _, year = get_params(request)
    try:
        query = "SELECT EXTRACT(MONTH FROM expense_date), SUM(amount) FROM Expenses WHERE account_id = %s"
        params = [acc_id]
        if year:
            query += " AND EXTRACT(YEAR FROM expense_date) = %s"
            params.append(year)
        query += " GROUP BY 1 ORDER BY 1"
        
        with connection.cursor() as cursor:
            cursor.execute(query, params)
            trend = [{'month': int(row[0]), 'total': float(row[1])} for row in cursor.fetchall()]
        return JsonResponse({'status': 'success', 'trend': trend})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

def get_income_expense_trend_api(request):
    acc_id, _, year = get_params(request)
    try:
        query_inc = "SELECT EXTRACT(MONTH FROM income_date) as m, SUM(amount) as inc FROM Income WHERE account_id = %s"
        params_inc = [acc_id]
        if year:
            query_inc += " AND EXTRACT(YEAR FROM income_date) = %s"
            params_inc.append(year)
        query_inc += " GROUP BY 1"

        query_exp = "SELECT EXTRACT(MONTH FROM expense_date) as m, SUM(amount) as exp FROM Expenses WHERE account_id = %s"
        params_exp = [acc_id]
        if year:
            query_exp += " AND EXTRACT(YEAR FROM expense_date) = %s"
            params_exp.append(year)
        query_exp += " GROUP BY 1"

        with connection.cursor() as cursor:
            cursor.execute(f"""
                SELECT 
                    COALESCE(i.m, e.m) as month,
                    SUM(COALESCE(i.inc, 0)) as income,
                    SUM(COALESCE(e.exp, 0)) as expense
                FROM ({query_inc}) i
                FULL OUTER JOIN ({query_exp}) e ON i.m = e.m
                GROUP BY 1 ORDER BY 1
            """, params_inc + params_exp)
            trend = [{
                'month': new_date_month(int(row[0])), 
                'income': float(row[1]), 
                'expense': float(row[2])
            } for row in cursor.fetchall()]
        return JsonResponse({'status': 'success', 'trend': trend})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

def new_date_month(m):
    import calendar
    return calendar.month_name[m][:3]

def get_tax_info_api(request):
    acc_id, month, year = get_params(request)
    try:
        query = "SELECT SUM(amount) FROM Income WHERE account_id = %s"
        params = [acc_id]
        if month:
            query += " AND EXTRACT(MONTH FROM income_date) = %s"
            params.append(month)
        if year:
            query += " AND EXTRACT(YEAR FROM income_date) = %s"
            params.append(year)

        with connection.cursor() as cursor:
            cursor.execute(query, params)
            inc = cursor.fetchone()[0] or 0
        tax_due = float(inc) * 0.10
        return JsonResponse({'status': 'success', 'tax_due': tax_due})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

def get_advanced_analytics_api(request):
    acc_id, month, year = get_params(request)
    try:
        with connection.cursor() as cursor:
            # Conditional filters for Top 5
            q_top = """
                SELECT e.expense_date, c.name, e.amount, e.description 
                FROM Expenses e JOIN Categories c ON e.category_id = c.category_id
                WHERE e.account_id = %s
            """
            p_top = [acc_id]
            if month: q_top += " AND EXTRACT(MONTH FROM e.expense_date) = %s"; p_top.append(month)
            if year: q_top += " AND EXTRACT(YEAR FROM e.expense_date) = %s"; p_top.append(year)
            q_top += " ORDER BY e.amount DESC LIMIT 5"
            cursor.execute(q_top, p_top)
            top_expenses = [{'date': str(row[0]), 'category': row[1], 'amount': float(row[2]), 'description': row[3]} for row in cursor.fetchall()]

            # Daily Spending
            q_daily = "SELECT EXTRACT(DAY FROM expense_date), SUM(amount) FROM Expenses WHERE account_id = %s"
            p_daily = [acc_id]
            if month: q_daily += " AND EXTRACT(MONTH FROM expense_date) = %s"; p_daily.append(month)
            if year: q_daily += " AND EXTRACT(YEAR FROM expense_date) = %s"; p_daily.append(year)
            q_daily += " GROUP BY 1 ORDER BY 1"
            cursor.execute(q_daily, p_daily)
            daily = [{'day': int(row[0]), 'amount': float(row[1])} for row in cursor.fetchall()]

            # Health Score
            cursor.execute("SELECT SUM(amount) FROM Income WHERE account_id = %s", [acc_id])
            total_inc_all = float(cursor.fetchone()[0] or 1)
            cursor.execute("SELECT SUM(amount) FROM Expenses WHERE account_id = %s", [acc_id])
            total_exp_all = float(cursor.fetchone()[0] or 0)
            health_score = max(0, min(100, ((total_inc_all - total_exp_all) / total_inc_all) * 100))
            
            cursor.execute("SELECT AVG(amount) FROM Expenses WHERE account_id = %s", [acc_id])
            avg_spend = float(cursor.fetchone()[0] or 0)

            cursor.execute("""
                SELECT c.name FROM Expenses e JOIN Categories c ON e.category_id = c.category_id
                WHERE e.account_id = %s GROUP BY c.name ORDER BY SUM(e.amount) DESC LIMIT 1
            """, [acc_id])
            row = cursor.fetchone()
            highest_cat = row[0] if row else "N/A"

        return JsonResponse({
            'status': 'success',
            'data': {
                'top_5_expenses': top_expenses,
                'daily_spending': daily,
                'health_score': health_score,
                'average_daily_spending': avg_spend,
                'highest_category': highest_cat,
                'num_transactions': len(daily)
            }
        })
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

@csrf_exempt
def mark_alerts_read_api(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            acc_id = data.get('account_id')
            with connection.cursor() as cursor:
                cursor.execute("UPDATE Alerts SET is_read = TRUE WHERE account_id = %s", [acc_id])
            return JsonResponse({'status': 'success'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)
