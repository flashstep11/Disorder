from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import numpy as np
import joblib
from io import StringIO

app = FastAPI()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load model
model = joblib.load('churn_model.pkl')

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    try:
        # Read file
        contents = await file.read()
        df = pd.read_csv(StringIO(contents.decode('utf-8')))
        
        # Make predictions
        predictions = model.predict_proba(df)[:, 1]
        
        # Create response
        customers = []
        for idx, row in df.iterrows():
            customers.append({
                'customerId': row.get('customer_id', f'CUST{idx:04d}'),
                'churnProbability': float(predictions[idx]),
                'region': row.get('region', 'Unknown'),
                'product': row.get('product', 'Unknown'),
                'tenure': int(row.get('tenure', 0)),
                'monthlyCharges': float(row.get('monthly_charges', 0)),
                'topReason': 'Model-based prediction'
            })
        
        summary = {
            'totalCustomers': len(customers),
            'avgChurnProb': float(np.mean(predictions)),
            'highRiskCount': int(np.sum(predictions > 0.7)),
            'highRiskPercent': float(np.sum(predictions > 0.7) / len(predictions) * 100)
        }
        
        return {
            'summary': summary,
            'customers': customers
        }
    
    except Exception as e:
        return {'error': str(e)}, 400

# Run with: uvicorn main:app --reload