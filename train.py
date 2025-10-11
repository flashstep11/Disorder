# File: train.py

import pandas as pd
import lightgbm as lgb
from sklearn.model_selection import train_test_split
from sklearn.metrics import roc_auc_score, classification_report
import joblib
import warnings

warnings.filterwarnings('ignore')

def train_model():
    """
    Loads preprocessed data, trains a LightGBM churn prediction model,
    evaluates it, and saves the final model artifact.
    """
    print("--- Model Training Pipeline Started ---")
    
    # 1. Load Preprocessed Data
    try:
        X = pd.read_csv('processed_features.csv')
        y = pd.read_csv('processed_target.csv').squeeze() # .squeeze() converts it to a Series
        print("✅ 1/4: Preprocessed data loaded successfully.")
    except FileNotFoundError:
        print("❌ Error: Processed data files not found. Please run preprocessing.py first.")
        return

    # 2. Prepare for Training
    ratio = y.value_counts()[0] / y.value_counts()[1]
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)
    print(f"✅ 2/4: Data prepared for training. scale_pos_weight is {ratio:.2f}.")
    
    # 3. Model Training
    model = lgb.LGBMClassifier(
        objective='binary',
        metric='auc',
        scale_pos_weight=ratio,
        random_state=42
    )
    
    print("🚀 3/4: Training the model...")
    model.fit(X_train, y_train)
    print("✅ Model training complete!")

    # 4. Evaluate and Save Model
    predictions = model.predict(X_test)
    proba_predictions = model.predict_proba(X_test)[:, 1]

    # Set a lower threshold to catch more churners
    custom_threshold = 0.40

    # Get new predictions based on your threshold
    new_predictions = (proba_predictions >= custom_threshold).astype(int)


    print("\n--- Model Evaluation ---")
    print(f"🎯 AUC Score: {roc_auc_score(y_test, proba_predictions):.4f}")
    print("\n📋 Classification Report:")
    print(classification_report(y_test, new_predictions, target_names=['Did Not Churn (0)', 'Churned (1)']))

    # Save the trained model to a file
    joblib.dump(model, 'churn_model.pkl')
    print("\n✅ 4/4: Trained model saved to churn_model.pkl.")
    print("\n--- Training Pipeline Finished ---")

if __name__ == "__main__":
    train_model()