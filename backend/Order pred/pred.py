import pandas as pd
import numpy as np
from datetime import datetime
import os
import json

# Use absolute path for the CSV file based on the script location
script_dir = os.path.dirname(os.path.abspath(__file__))
csv_path = os.path.join(script_dir, "medical_orders.csv")

df = pd.read_csv(csv_path)

df["Date"] = pd.to_datetime(df["Date"], format="%d/%m/%Y")

df["YearMonth"] = df["Date"].dt.to_period("M")

monthly_sales = (
    df.groupby(["Medicine_Ordered", "YearMonth"])
    .size()
    .reset_index(name="Quantity_Sold")
)

sales_pivot = monthly_sales.pivot(
    index="Medicine_Ordered", columns="YearMonth", values="Quantity_Sold"
).fillna(0)


def predict_next_month_order(row):
    recent_sales = row.iloc[-3:]

    avg_demand = recent_sales.mean()

    safety_stock = avg_demand * 0.20

    prediction = np.ceil(avg_demand + safety_stock)

    return int(prediction)


prediction_df = pd.DataFrame()
prediction_df["Medicine"] = sales_pivot.index
prediction_df["Historical_Avg_3Mo"] = (
    sales_pivot.iloc[:, -3:].mean(axis=1).values.round(1)
)
prediction_df["Recommended_Order_Qty"] = sales_pivot.apply(
    predict_next_month_order, axis=1
).values

prediction_df = prediction_df.sort_values(by="Recommended_Order_Qty", ascending=False)

# Output JSON for API integration
print(prediction_df.to_json(orient="records"))
