from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from processor import get_stock_data
from model import train_and_predict

app = FastAPI()

# Allow your Next.js frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/predict/{ticker}")
async def predict_roi(ticker: str):
    try:
        data = get_stock_data(ticker)
        roi = train_and_predict(data)
        
        # Prescription logic based on predicted ROI and RSI
        last_rsi = data['RSI'].iloc[-1]
        prescription = "Neutral"
        if roi > 0.03 and last_rsi < 70:
            prescription = "Strong Buy"
        elif roi < -0.02 or last_rsi > 75:
            prescription = "Reduce Exposure"
            
        return {
            "status": "success",
            "ticker": ticker.upper(),
            "current_price": round(data['Close'].iloc[-1], 2),
            "predicted_roi": f"{roi*100:.2f}%",
            "prescription": prescription,
            "chart_data": data['Close'].tail(30).tolist() # For the 30-day graph
        }
    except Exception as e:
        return {"status": "error", "message": str(e)}