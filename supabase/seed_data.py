
import os
import pandas as pd
from dotenv import load_dotenv
from supabase import create_client

print("Starting Supabase data upload...")

# Load environment variables
load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    raise ValueError("Supabase credentials are missing. Check your .env file.")

# Connect to Supabase
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

print("Connected to Supabase successfully!")

# Load cleaned dataset
csv_path = "data/processed/cleaned_sales.csv"
df = pd.read_csv(csv_path)

# Rename columns to match Supabase table
df = df.rename(columns={
    "Order_ID": "order_id",
    "Order_Date": "order_date",
    "Customer_ID": "customer_id",
    "Product_ID": "product_id",
    "Product_Name": "product_name",
    "Category": "category",
    "Quantity": "quantity",
    "Unit_Price": "unit_price",
    "Total_Amount": "total_amount",
    "Payment_Method": "payment_method",
    "City": "city",
    "Order_Status": "order_status"
})

# Format dates
df["order_date"] = pd.to_datetime(df["order_date"]).dt.strftime("%Y-%m-%d")

# Convert missing values to None
df = df.astype(object).where(pd.notna(df), None)

records = df.to_dict(orient="records")

print("Total records:", len(records))

# Upload records in batches
batch_size = 100

for i in range(0, len(records), batch_size):
    batch = records[i:i + batch_size]

    supabase.table("sales").insert(batch).execute()

    print(f"Uploaded {min(i + batch_size, len(records))} / {len(records)}")

print("SUCCESS! All records uploaded to Supabase.")
