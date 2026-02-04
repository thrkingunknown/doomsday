import pandas as pd
import numpy as np
from datetime import datetime
import pandas as pd

df = pd.read_csv("medical_orders.csv")

df['Date'] = pd.to_datetime(df['Date'], format='%d/%m/%Y')

df['YearMonth'] = df['Date'].dt.to_period('M')

monthly_sales = df.groupby(['Medicine_Ordered', 'YearMonth']).size().reset_index(name='Quantity_Sold')

sales_pivot = monthly_sales.pivot(index='Medicine_Ordered', columns='YearMonth', values='Quantity_Sold').fillna(0)

def predict_next_month_order(row):
    recent_sales = row.iloc[-3:] 
    
    avg_demand = recent_sales.mean()
    
    safety_stock = avg_demand * 0.20
    
    prediction = np.ceil(avg_demand + safety_stock)
    
    return int(prediction)

prediction_df = pd.DataFrame()
prediction_df['Medicine'] = sales_pivot.index
prediction_df['Historical_Avg_3Mo'] = sales_pivot.iloc[:, -3:].mean(axis=1).values.round(1)
prediction_df['Recommended_Order_Qty'] = sales_pivot.apply(predict_next_month_order, axis=1).values

prediction_df = prediction_df.sort_values(by='Recommended_Order_Qty', ascending=False)

print("--- PREDICTIVE STOCKING REPORT FOR NEXT MONTH ---")
print(prediction_df.head(20).to_string(index=False))

prediction_df.to_csv("next_month_pharmacy_order.csv", index=False)