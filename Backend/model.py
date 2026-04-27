import xgboost as xgb
from sklearn.model_selection import train_test_split

def train_and_predict(df):
    # Selecting optimized columns for our grid layout
    features = ['Close', 'SMA_20', 'SMA_50', 'RSI', 'Daily_Return']
    X = df[features]
    y = df['Target_ROI']
    
    # Split without shuffling to maintain time-series integrity
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.1, shuffle=False)
    
    # Initialize and train XGBoost
    model = xgb.XGBRegressor(
        n_estimators=100, 
        max_depth=3, 
        learning_rate=0.1, 
        objective='reg:squarederror'
    )
    model.fit(X_train, y_train)
    
    # Predict the ROI for the most recent data point
    latest_features = X.tail(1)
    prediction = model.predict(latest_features)[0]
    
    return prediction