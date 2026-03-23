from sklearn.linear_model import LinearRegression
import numpy as np

def predict_next_month(historical_data):
    # historical_data format: [(month1, sum1), (month2, sum2), ...]
    if len(historical_data) < 2:
        return "Not enough data to predict."

    X = np.array([row[0] for row in historical_data]).reshape(-1, 1) # Months
    y = np.array([row[1] for row in historical_data])                # Expense amounts

    model = LinearRegression()
    model.fit(X, y)

    # Predict for the next consecutive month
    next_month = np.array([[X[-1][0] + 1]])
    prediction = model.predict(next_month)
    
    return round(prediction[0], 2)
