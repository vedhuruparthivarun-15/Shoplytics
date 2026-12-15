
import os
from dotenv import load_dotenv
from supabase import create_client

# Load environment variables from project root
load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

# Check credentials
if not SUPABASE_URL or not SUPABASE_KEY:
    raise ValueError("Supabase credentials are missing in .env")

# Connect to Supabase
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)


# Function to retrieve ALL sales records
def get_sales():

    all_sales = []
    batch_size = 500
    start = 0

    while True:

        end = start + batch_size - 1

        print(f"Requesting records {start} to {end}...")

        response = (
            supabase.table("sales")
            .select("*")
            .range(start, end)
            .execute()
        )

        batch = response.data

        print(f"Records received: {len(batch)}")

        all_sales.extend(batch)

        if len(batch) < batch_size:
            break

        start += batch_size

    print(f"Total records retrieved: {len(all_sales)}")

    return all_sales
