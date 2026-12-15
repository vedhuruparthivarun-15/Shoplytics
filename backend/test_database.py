
from database import get_sales

print("\nStarting Supabase database test...\n")

try:
    sales = get_sales()

    print("\n--------------------------------")
    print("SUPABASE CONNECTION SUCCESSFUL!")
    print("--------------------------------")

    print("Total records retrieved:", len(sales))

    if sales:
        print("\nFirst sales record:")
        print(sales[0])

except Exception as e:
    print("\nDATABASE ERROR:")
    print(e)
