📂 Setup and Compilation Instructions
Follow these steps to set up and run the project on your local machine.

Prerequisites
Python: Version 3.8 or newer.

Node.js & npm: Version 16 or newer.

Your dataset CSV files (customer.csv, address.csv, etc.) placed inside a folder named archive/.

1. Backend Setup (Flask Server)
First, navigate to the project's root directory in your terminal.

# 1. Create a Python virtual environment
python -m venv venv

# 2. Activate the virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# 3. Install the required Python packages
pip install -r requirements.txt

# 4. Run the data preprocessing script
# This will generate 'processed_features.csv' and 'processed_target.csv'
python preprocessing.py

# 5. Run the model training script
# This will train the model and save 'churn_model.pkl'
python train.py

# 6. Run the Flask backend server
# The API will be available at [http://127.0.0.1:5000](http://127.0.0.1:5000)
python app.py

Your backend is now running! Leave this terminal open.

2. Frontend Setup (React App)
Open a new terminal window and navigate to the project's root directory.

# 1. Install the required npm packages
npm install

# 2. Start the React development server
# The application will open in your browser at http://localhost:3000
npm start

Your frontend is now running and connected to the backend. You can now use the application.

📋 How to Use the Application
Load Data: Open the web application in your browser. Click the "Load Original Data" button. The dashboard will populate with an analysis of the entire customer base.

Explore Insights: Use the summary cards, charts, and table filters to understand the overall churn landscape.

Analyze an Individual: Click "Details" on any customer in the table to open the modal. Here you can see the specific reasons for their churn risk.

Test a 1-on-1 Strategy: In the modal, use the "Retention Strategy Simulator" to modify actionable factors like the annual premium and click "Run Simulation" to see the impact.

Model a Global Strategy: On the main dashboard, use the "Global Policy Simulator" to apply a percentage-based change to all customers' premiums and click "Apply" to see how it affects the entire dataset. Click "Reset" to return to the original analysis.

📁 Project Structure
.
├── archive/
│   ├── customer.csv
│   ├── demographic.csv
│   ├── address.csv
│   └── termination.csv
├── public/
├── src/
│   └── ChurnPredictionUI.js  # Main React component
├── app.py                      # Flask backend API
├── eai.py                      # Explainable AI Engine
├── preprocessing.py            # Data cleaning and feature engineering
├── train.py                    # Model training and hyperparameter tuning
├── churn_model.pkl             # (Generated) Trained model file
├── processed_features.csv      # (Generated) Processed data
├── processed_target.csv        # (Generated) Processed data
├── package.json
└── requirements.txt




🛡 ChurnShield AI: Explainable Churn Reasoning & Retention Insights

Hackathon Submission for: AI Powered Churn Reasoning and Retention Insights for Auto Insurance

ChurnShield AI is an end-to-end, production-ready prototype that leverages machine learning and explainable AI (XAI) to predict customer churn and provide actionable retention strategies. It's designed for non-technical business users, transforming a complex "black box" model into an intuitive, interactive dashboard that delivers clear, data-driven insights.

✨ Key Features Implemented

Our solution directly addresses the core challenges of the hackathon by providing a working web app that analyzes historical data, predicts churn with high accuracy, and explains its reasoning in plain language.

    BULK CUSTOMER PREDICTION & ANALYSIS

        Seamless Data Ingestion: The backend automatically handles extraction, merging, and feature engineering, mirroring the exact steps used for model training to ensure consistency and reliability.

        Strategic Summary Dashboard: Upon processing, the dashboard immediately presents a high-level overview, showing the total number of customers analyzed and a breakdown of their calculated risk levels (High, Moderate, Low).

INDIVIDUAL CUSTOMER DEEP DIVE WITH XAI

    Interactive Customer Table: A clean, sortable table displays all customers from the uploaded batch, showing their ID, a precise churn probability score, and their categorized risk level.

    Root Cause Analysis (The "Why"): Clicking on any customer reveals a detailed explanation of their churn score.

        SHAP-Powered Visuals: A bar chart clearly visualizes the top features pushing the churn risk up (in red) or down (in green), providing instant insight.

        Natural Language Reasoning: We've implemented a "Reasoning Generator" that creates a simple, auto-generated sentence explaining the primary reason for the prediction (e.g., “This customer has a HIGH churn risk (78.2%), driven primarily by their high Premium-to-Income Ratio.”).

ACTIONABLE RETENTION STRATEGIES

    Context-Aware Recommendations: For each high-risk customer, the system generates a list of concrete, actionable retention strategies tailored to their specific risk factors. This moves beyond prediction and into proactive intervention.

    Targeted Actions: Instead of generic advice, the recommendations are specific. For example:

        If risk is driven by high premium: "Review policy for potential safe driver or multi-car discounts."

        If a new customer is at risk: "Proactively schedule a 'new customer check-in' call to build loyalty."

RIGOROUS & UNBIASED ACCURACY (PROOF OF CORRECTNESS)

    Dedicated Validation Suite: We created a generate_full_accuracy_report.py script that generates a comprehensive visual report (accuracy_report.png). This report proves the model's accuracy using unbiased metrics like ROC-AUC (0.88+) and Balanced Accuracy, which are essential for imbalanced datasets like churn.

    Robustness & Fairness: The validation process includes 5-fold cross-validation to ensure the model is stable and not overfit, and a calibration curve to verify the reliability of its probability scores. This directly addresses the hackathon's evaluation criteria for "Accuracy & Reliability" and "handling of imbalanced data."

🏗 Project Architecture

Our solution is broken into distinct, modular components as required by the hackathon guidelines.

    Frontend (React JS): A modern, responsive user interface that handles file uploads and displays predictions and explanations in an intuitive way.

    Backend (Python/Flask): A robust API that manages data processing, runs the machine learning model, and serves the explainability insights generated by the EAI engine.

    ML & EAI Core (Python):

        A LightGBM model, hyperparameter-tuned with Optuna, trained on preprocessed data to handle class imbalance effectively using scale_pos_weight.

        Our custom ChurnExplainabilityEngine which uses SHAP to generate feature contributions and provides the logic for natural language reasoning and recommendations.

🛠 Technology Stack

    Frontend:              React JS, Axios, Chart.js, Tailwind CSS

    Backend:               Python, Flask

    Machine Learning:      Scikit-learn, LightGBM, Pandas, NumPy, Optuna

    Explainability (XAI):  SHAP

    Data Validation:       Matplotlib, Seaborn

🚀 Getting Started

🏆 How We Addressed the Hackathon Criteria

    Innovation & Creativity: Our Natural Language Reasoning and context-aware recommendations provide a novel approach to making complex XAI results truly accessible and actionable for business users.

    Technical Implementation: We used an industry-standard LightGBM model, systematic hyperparameter tuning with Optuna, and a robust SHAP-based explainability engine, demonstrating a deep application of AI/ML.

    Accuracy & Reliability: Our dedicated validation script proves high accuracy with unbiased metrics (ROC-AUC, Balanced Accuracy) and confirms robustness through 5-fold cross-validation, explicitly addressing the need to avoid overfitting and handle imbalanced data.

    Usability & Explainability: The React dashboard is the centerpiece of our solution, designed specifically for non-technical users. It transforms complex data into simple charts, text, and actionable recommendations, moving far beyond a "black box".

    Scalability & Realism: The batch-processing backend and modular architecture are designed to scale. The entire workflow, from data ingestion to providing retention strategies, is a realistic solution for a real-world business context.