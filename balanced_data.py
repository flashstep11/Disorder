# File: create_balanced_set.py

import pandas as pd
import warnings

warnings.filterwarnings('ignore')

def create_balanced_dataset():
    """
    Loads the processed (but imbalanced) dataset, performs undersampling
    to create a 1:1 churn ratio, and saves the new balanced data.
    """
    print("--- Balanced Dataset Creation Started ---")

    # 1. Load the already processed data
    try:
        X = pd.read_csv('processed_features.csv')
        y = pd.read_csv('processed_target.csv')
        print("✅ 1/4: Loaded processed feature and target files.")
    except FileNotFoundError:
        print("❌ Error: Processed data files not found. Please run preprocessing.py first.")
        return

    # 2. Combine into a single DataFrame for easy manipulation
    df = pd.concat([X, y], axis=1)
    
    # Separate the majority (non-churners) and minority (churners) classes
    df_majority = df[df.churn == 0]
    df_minority = df[df.churn == 1]
    
    n_churners = len(df_minority)
    print(f"✅ 2/4: Found {n_churners} churners and {len(df_majority)} non-churners.")

    # 3. Undersample the majority class
    # Randomly select a sample of non-churners equal in size to the churner group
    df_majority_downsampled = df_majority.sample(n=n_churners, random_state=42)
    print(f"✅ 3/4: Downsampled non-churners to {len(df_majority_downsampled)} records.")

    # 4. Combine the balanced data and shuffle
    df_balanced = pd.concat([df_majority_downsampled, df_minority])
    # Shuffle the dataset to mix the churners and non-churners
    df_balanced = df_balanced.sample(frac=1, random_state=42).reset_index(drop=True)
    
    print(f"✅ 4/4: Created final balanced dataset with {len(df_balanced)} total records.")
    
    # Save the new balanced files
    X_balanced = df_balanced.drop('churn', axis=1)
    y_balanced = df_balanced['churn']
    
    X_balanced.to_csv('balanced_features.csv', index=False)
    y_balanced.to_csv('balanced_target.csv', index=False)
    
    print("\n--- Balanced dataset saved to 'balanced_features.csv' and 'balanced_target.csv' ---")

if __name__ == "__main__":
    create_balanced_dataset()