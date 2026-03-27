from django.db import connection
from django.http import JsonResponse
import json
from django.views.decorators.csrf import csrf_exempt
from .ml_model import predict_next_month

@csrf_exempt
def add_expense_api(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        try:
            with connection.cursor() as cursor:
                # Calling PostgreSQL Stored Procedure
                cursor.execute("CALL add_expense(%s, %s, %s, %s, %s)", [
                    data['user_id'], data['category_id'], data['amount'], 
                    data['date'], data['description']
                ])
            return JsonResponse({'status': 'success', 'message': 'Expense stored via PL/SQL procedure.'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

def get_summary_api(request, user_id, month, year):
    with connection.cursor() as cursor:
        # Calling PostgreSQL Function
        cursor.execute("SELECT get_total_expense(%s, %s, %s)", [user_id, month, year])
        total = cursor.fetchone()[0]
    return JsonResponse({'user_id': user_id, 'month': month, 'total_expense': total})

def get_alerts_api(request, user_id):
    with connection.cursor() as cursor:
        cursor.execute("SELECT message, created_at FROM Alerts WHERE user_id = %s AND is_read = FALSE", [user_id])
        alerts = [{'message': row[0], 'date': row[1]} for row in cursor.fetchall()]
    return JsonResponse({'alerts': alerts})

def predict_future_expense_api(request, user_id):
    # Fetch historical data and pass to ML
    with connection.cursor() as cursor:
        cursor.execute("""
            SELECT EXTRACT(MONTH FROM expense_date), SUM(amount)
            FROM Expenses WHERE user_id = %s GROUP BY EXTRACT(MONTH FROM expense_date) ORDER BY 1
        """, [user_id])
        data = cursor.fetchall()
    
    prediction = predict_next_month(data)
    return JsonResponse({"predicted_next_month_expense": prediction})

def get_categories_api(request):
    if request.method == 'GET':
        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT category_id, name FROM Categories")
                categories = [{'category_id': row[0], 'name': row[1]} for row in cursor.fetchall()]
            return JsonResponse({'categories': categories})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

def get_alerts_list_api(request):
    # Defaults to user 1 for simplicity
    user_id = request.GET.get('user_id', 1)
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT message, created_at FROM Alerts WHERE user_id = %s AND is_read = FALSE ORDER BY created_at DESC", [user_id])
            alerts = [{'message': row[0], 'date': row[1]} for row in cursor.fetchall()]
        return JsonResponse({'alerts': alerts})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

def get_dashboard_summary_api(request):
    user_id = request.GET.get('user_id', 1)
    # Using 3 for month and 2024 for year as defaults based on existing code context
    month = request.GET.get('month', 3)
    year = request.GET.get('year', 2024)
    
    try:
        with connection.cursor() as cursor:
            # Total Income
            cursor.execute("SELECT SUM(amount) FROM Income WHERE user_id = %s", [user_id])
            row = cursor.fetchone()
            total_income = row[0] if (row and row[0]) else 0

            # Total Expense
            cursor.execute("SELECT SUM(amount) FROM Expenses WHERE user_id = %s", [user_id])
            row = cursor.fetchone()
            total_expense = row[0] if (row and row[0]) else 0

            # Total Expense (Current Month)
            cursor.execute("SELECT get_total_expense(%s, %s, %s)", [user_id, month, year])
            row = cursor.fetchone()
            current_month_expense = row[0] if (row and row[0]) else 0

            # Remaining Budget (Assuming we get budget for month/year)
            cursor.execute("SELECT amount FROM Budget WHERE user_id = %s AND budget_month = %s AND budget_year = %s", [user_id, month, year])
            row = cursor.fetchone()
            budget = row[0] if (row and row[0]) else 0
            remaining_budget = budget - current_month_expense

            # Predicted Expense
            cursor.execute("SELECT predicted_amount FROM Predictions WHERE user_id = %s ORDER BY prediction_id DESC LIMIT 1", [user_id])
            row = cursor.fetchone()
            predicted_expense = row[0] if row else 0

        return JsonResponse({
            'total_income': total_income,
            'total_expense': total_expense,
            'remaining_budget': remaining_budget,
            'predicted_expense': predicted_expense
        })
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

def get_category_spending_api(request):
    user_id = request.GET.get('user_id', 1)
    try:
        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT c.name, SUM(e.amount) 
                FROM Expenses e 
                JOIN Categories c ON e.category_id = c.category_id 
                WHERE e.user_id = %s 
                GROUP BY c.name
            """, [user_id])
            spending = [{'name': row[0], 'value': row[1]} for row in cursor.fetchall()]
        return JsonResponse({'spending': spending})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)}, status=400)
