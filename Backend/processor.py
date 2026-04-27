import yfinance as yf
import pandas as pd
import numpy as np

def get_stock_data(ticker: str):
    # Fetch 2 years of data for a balance of speed and training depth
    df = yf.download(ticker, period="2y", interval="1d")
    
    # Feature Engineering (Optimized for XGBoost)
    df['SMA_20'] = df['Close'].rolling(window=20).mean()
    df['SMA_50'] = df['Close'].rolling(window=50).mean()
    
    # RSI (Relative Strength Index) - Key for 'Prescription' logic
    delta = df['Close'].diff()
    gain = (delta.where(delta > 0, 0)).rolling(window=14).mean()
    loss = (-delta.where(delta < 0, 0)).rolling(window=14).mean()
    rs = gain / loss
    df['RSI'] = 100 - (100 / (1 + rs))
    
    # Daily Returns (Volatility feature)
    df['Daily_Return'] = df['Close'].pct_change()
    
    # Target ROI: What happens 7 days from now?
    df['Target_ROI'] = (df['Close'].shift(-7) - df['Close']) / df['Close']
    
    return df.dropna()