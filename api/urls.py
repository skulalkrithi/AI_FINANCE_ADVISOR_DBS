from django.urls import path
from . import views

urlpatterns = [
    # Auth
    path('auth/register/', views.register_api, name='register'),
    path('auth/login/', views.login_api, name='login'),
    
    # Data Entry
    path('add-expense/', views.add_expense_api, name='add_expense'),
    path('add-income/', views.add_income_api, name='add_income'),
    path('set-budget/', views.set_budget_api, name='set_budget'),
    
    # Deletion
    path('expense/delete/<int:expense_id>/', views.delete_expense_api, name='delete_expense'),
    path('income/delete/<int:income_id>/', views.delete_income_api, name='delete_income'),

    # Lists
    path('expenses/', views.get_expenses_list_api, name='get_expenses'),
    path('income/', views.get_income_list_api, name='get_income'),
    path('categories/', views.get_categories_api, name='get_categories'),
    
    # Analytics & Summaries
    path('category-totals/', views.get_category_totals_api, name='category_totals'),
    path('monthly-total/', views.get_monthly_total_api, name='monthly_total'),
    path('get-financial-summary/', views.get_financial_summary_api, name='financial_summary'),
    path('get-recent-transactions/', views.get_recent_transactions_api, name='recent_transactions'),
    path('get-full-expense-table/', views.get_full_expense_table_api, name='full_expense_table'),
    path('dashboard-summary/', views.get_dashboard_summary_api, name='dashboard_summary'),
    path('category-spending/', views.get_category_spending_api, name='category_spending'),
    path('spending-trend/', views.get_spending_trend_api, name='spending_trend'),
    path('income-expense-trend/', views.get_income_expense_trend_api, name='income_expense_trend'),
    path('tax-info/', views.get_tax_info_api, name='tax_info'),
    path('advanced-analytics/', views.get_advanced_analytics_api, name='advanced_analytics'),
    path('balance-history/', views.get_balance_history_api, name='balance_history'),
    
    # Alerts & Prediction
    path('alerts/', views.get_alerts_list_api, name='get_alerts_list'),
    path('mark-alerts-read/', views.mark_alerts_read_api, name='mark_alerts_read'),
    path('predict/', views.predict_future_expense_api, name='predict_expense'),
]
