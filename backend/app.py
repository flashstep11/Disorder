# File: app.py

from flask import Flask, jsonify, request
from flask_cors import CORS
import pandas as pd
from eai import ChurnExplainabilityEngine 

# --- FLASK APP AND ENGINE INITIALIZATION ---
app = Flask(__name__)
# Enable CORS for frontend communication
CORS(app) 

engine = None
all_customer_data = None
MODEL_FEATURE_NAMES = []

try:
    # 1. Load the engine and the full dataset (to get the list of required features)
    # NOTE: Ensure 'churn_model.pkl' and 'processed_features.csv' are in the correct directory.
    engine = ChurnExplainabilityEngine(model_path='churn_model.pkl')
    all_customer_data = pd.read_csv('processed_features.csv')
    
    # 2. Get the list of features the model was trained on
    MODEL_FEATURE_NAMES = all_customer_data.columns.tolist() 
    
    engine.initialize_explainer(all_customer_data)
    print("--- 🚀 Engine is ready and running! ---")
except Exception as e:
    print(f"❌ CRITICAL ERROR: {e}. Could not start API server.")
    engine = None


# --- EXISTING /analyze ENDPOINT ---
@app.route('/analyze', methods=['GET'])
def analyze_churn():
    if engine is None:
        return jsonify({"error": "Engine is not initialized."}), 500
        
    # Process a sample for the main dashboard table
    # NOTE: We use all_customer_data which is the full dataset read globally
    sample_data = all_customer_data.head(2000)
    explanations = engine.batch_explain(sample_data)
    return jsonify(explanations)


# --- NEW /simulate ENDPOINT FOR THE WHAT-IF SIMULATOR (CORRECTED) ---
@app.route('/simulate', methods=['POST'])
def simulate_churn():
    if engine is None:
        return jsonify({"error": "Engine is not initialized."}), 500

    try:
        modified_customer_data = request.json
        
        # 1. Get a copy of the *first* customer row as a template
        #    This ensures all features (including one-hot encoded ones) are present.
        customer_template = all_customer_data.iloc[[0]].copy()

        # 2. Update the template with the modified values from the frontend
        for feature, value in modified_customer_data.items():
            
            # --- FIX: Handle NoneType/null values explicitly ---
            if value is None:
                # If a value is sent as None/null, treat it as 0.0 (or you could use its original value)
                val_to_use = 0.0
            else:
                # Ensure the value is cast to float, which handles the previous dtype error
                val_to_use = float(value)
            
            # Update the template DataFrame with the new value
            if feature in customer_template.columns:
                 customer_template[feature] = val_to_use
            # Else: ignore features that don't belong (safeguard)

        # 3. CRITICAL STEP: Explicitly cast all columns to a numeric type (float)
        #    This prevents the "ValueError: pandas dtypes must be int, float or bool."
        #    and ensures LightGBM gets clean numerical input.
        for col in customer_template.columns:
            customer_template[col] = pd.to_numeric(customer_template[col], errors='coerce').astype(float)
            
        # 4. Run the explanation engine
        explanation = engine.explain_prediction(customer_template)
        
        # 5. Send the new explanation back
        return jsonify(explanation)
    
    except KeyError as e:
        return jsonify({"error": f"Feature {e} not found in model features. Check frontend payload."}), 400
    except ValueError as e:
        # Catch errors from the float(value) conversion, which is now unlikely due to the None check
        return jsonify({"error": f"Data conversion error: {e}. Input value might not be a number."}), 400
    except Exception as e:
        print(f"Error in simulate_churn: {e}")
        return jsonify({"error": f"Simulation failed due to a backend error: {e}"}), 500


if __name__ == '__main__':
    # Run the server in debug mode for development
    app.run(debug=True, host='0.0.0.0', port=5000)