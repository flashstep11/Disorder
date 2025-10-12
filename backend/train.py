# File: train.py

import pandas as pd
import lightgbm as lgb
from sklearn.model_selection import train_test_split
from sklearn.metrics import roc_auc_score, classification_report
import joblib
import warnings

warnings.filterwarnings('ignore')

# --- NEW FUNCTION ---
def create_interaction_features(df):
    """Creates new features based on interactions and ratios."""
    print("... Creating new interaction features ...")
    
    # Handle potential division by zero by adding a small constant (epsilon)
    epsilon = 1e-6 

    # 1. Financial Strain: How much of a burden is the premium relative to income?
    if 'CURR_ANN_AMT' in df.columns and 'INCOME' in df.columns:
        df['PREMIUM_TO_INCOME_RATIO'] = df['CURR_ANN_AMT'] / (df['INCOME'] + epsilon)

    # 2. Loyalty Metric: What portion of their life has the customer been with us?
    if 'DAYS_TENURE' in df.columns and 'AGE_IN_YEARS' in df.columns:
        df['TENURE_TO_AGE_RATIO'] = df['DAYS_TENURE'] / (df['AGE_IN_YEARS'] * 365 + epsilon)

    # 3. Stability Index: How long have they been a customer vs. how long they've lived at their home?
    if 'DAYS_TENURE' in df.columns and 'LENGTH_OF_RESIDENCE' in df.columns:
        df['TENURE_VS_RESIDENCE_RATIO'] = df['DAYS_TENURE'] / (df['LENGTH_OF_RESIDENCE'] * 365 + epsilon)
        
    print("✅ New features created successfully.")
    return df
# --- END NEW FUNCTION ---


def train_model():
    """
    Loads preprocessed data, creates new features, trains a LightGBM model,
    evaluates it, and saves the final model artifact.
    """
    print("--- Model Training Pipeline Started ---")
    
    # 1. Load Preprocessed Data
    try:
        X = pd.read_csv('processed_features.csv')
        y = pd.read_csv('processed_target.csv').squeeze()
        print("✅ 1/5: Preprocessed data loaded successfully.")
    except FileNotFoundError:
        print("❌ Error: Processed data files not found. Please run preprocessing.py first.")
        return

    # --- NEW STEP ---
    # 2. Feature Engineering
    X = create_interaction_features(X)
    print("✅ 2/5: Feature engineering complete.")
    # --- END NEW STEP ---

    # 3. Prepare for Training (Now step 3)
    ratio = y.value_counts()[0] / y.value_counts()[1]
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)
    print(f"✅ 3/5: Data prepared for training. scale_pos_weight is {ratio:.2f}.")
    
    # 4. Model Training (Now step 4)
    model = lgb.LGBMClassifier(
        objective='binary',
        metric='auc',
        scale_pos_weight=ratio,
        random_state=42
    )
    
    print("🚀 4/5: Training the model...")
    model.fit(X_train, y_train)
    print("✅ Model training complete!")

    # 5. Evaluate and Save Model (Now step 5)
    predictions = model.predict(X_test)
    proba_predictions = model.predict_proba(X_test)[:, 1]

    # custom_threshold = 0.40
    # new_predictions = (proba_predictions >= custom_threshold).astype(int)

    print("\n--- Model Evaluation ---")
    print(f"🎯 AUC Score: {roc_auc_score(y_test, proba_predictions):.4f}")
    print("\n📋 Classification Report:")
    print(classification_report(y_test, predictions, target_names=['Did Not Churn (0)', 'Churned (1)']))

    joblib.dump(model, 'churn_model.pkl')
    print(f"\n✅ 5/5: Trained model saved to churn_model.pkl.")
    print("\n--- Training Pipeline Finished ---")

if __name__ == "__main__":
    train_model()