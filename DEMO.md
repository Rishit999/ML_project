# CarPricerAI Demonstration Guide

Welcome to the **CarPricerAI** machine-learning-powered used car valuation platform! This document outlines the interactive features and walk-throughs across the three built-in roles: **Retail Buyers/Sellers**, **Dealers**, and **System Admins**.

---

## 🚀 Getting Started

At the top right of the dashboard header, you will find a **"Active Role Profile"** dropdown. You can switch roles instantly to experience different user-flows in real-time.

---

## 👤 Scenario A: The Retail Buyer / Seller
1. **Explore the Landing Page:** Navigate to the **Home** tab to read how our trained tree regressor works, explore testimonials, and evaluate high-level performance metrics ($R^2 \ge 0.85$).
2. **Initiate Price Check:** Click **"Initiate Price Check"** or navigate to the **Evaluate Car** tab.
3. **Step 1: Base Specs:** Search or select a brand (e.g., *Toyota*, *BMW*, or *Ford*). Watch the "Model Class" selection list dynamically pivot to only show valid dependent models! Select a registration year. Click **Next**.
4. **Step 2: Mechanical Profile:** Set the mileage (e.g. *45,000 km*), Fuel type, Transmission, and Engine Size in liters. Click **Next**.
5. **Step 3: Ownership/Territory:** Select a trading location, paint finish, and the number of previous owners.
6. **Compute Valuation:** Click **"Compute Valuation Check"**.
   - Watch the price count-up animation load.
   - Review the **95% Bayesian Confidence Intervals** mapping depreciation uncertainties.
   - Analyze the **Tree SHAP Attributions bar chart** showing positive and negative price contributors.
   - Read the tailored, AI-driven recommendation explaining listing strategies.
7. **Export Certificate:** Click **"Export Cert (PDF)"** to download or view a beautifully compiled, professional PDF valuation certificate featuring the vehicle parameters and prediction metadata.

---

## 💼 Scenario B: The Licensed Auto Dealer
1. **Switch Role:** Select **"Aria Sterling (Dealer)"** from the dropdown menu.
2. **Review Specialized Analytics:** Navigate to the **Market Analytics** tab.
   - As a dealer, you will see a highlighted **Dealer Performance Console** summarizing listed trade-in volumes and local XGBoost margin delta percentages ($~1.42\%$).
   - Monitor the responsive Recharts graphs:
     - *Price Trend by Year* (Line Chart)
     - *Average Price by Brand* (Bar Chart)
     - *Mileage vs. Estimated Price* (Scatter Plot Chart showing correlations)
     - *XGBoost Global Field Importance* (Horizontal Bar Chart showing weighting coefficients)

---

## 🔑 Scenario C: The System Admin Console
1. **Switch Role:** Select **"Aria Sterling (Admin)"** from the dropdown. This unlocks the restricted **Admin Controls** tab on the navigation sidebar.
2. **Navigate to Admin Controls:**
   - **User Base Profiles Tab:** Manage registered platform members. Toggle account activations or approve upgrade requests.
   - **CSV Ingestion Tab:** Review the dataset manager.
     - View the pre-loaded 100 benchmark rows validation panel.
     - Try pasting custom text or deleting values to test our schema validator! It checks for columns like *brand*, *model*, *year*, *mileage*, etc., in real-time.
   - **Model Retraining Panel Tab:** Check machine learning diagnostic indicators ($R^2$, MAE, RMSE, trained timestamps, and active model versions).
     - Click **"Trigger Fit Network"** to run an online retraining loop via FastAPI `/retrain`.
     - Watch the optimize animation and review the new deployed state parameters!
     - Test **"Version Rollback"** to revert estimators to baseline coefficients.
