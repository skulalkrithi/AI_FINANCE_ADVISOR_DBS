from django.urls import path
from . import views

urlpatterns = [
    path('add-expense', views.add_expense_api, name='add_expense_new'),
    path('expense/add', views.add_expense_api, name='add_expense'),
    path('categories', views.get_categories_api, name='get_categories'),
    path('summary/<int:user_id>/<int:month>/<int:year>', views.get_summary_api, name='get_summary'),
    path('alerts', views.get_alerts_list_api, name='get_alerts_list'),
    path('alerts/<int:user_id>', views.get_alerts_api, name='get_alerts'),
    path('predict/<int:user_id>', views.predict_future_expense_api, name='predict_expense'),
    path('dashboard-summary', views.get_dashboard_summary_api, name='dashboard_summary'),
    path('category-spending', views.get_category_spending_api, name='category_spending'),
]
