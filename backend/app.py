
from flask import Flask, jsonify, render_template
from flask_cors import CORS
from database import get_sales
from collections import defaultdict
from datetime import datetime

app = Flask(
    __name__,
    template_folder="../frontend/templates",
    static_folder="../frontend/static"
)

CORS(app)


# ==========================================
# HELPER FUNCTION
# ==========================================

def load_sales():
    return get_sales()


def calculate_summary(sales):
    total_revenue = sum(float(row["total_amount"]) for row in sales)
    total_items = sum(int(row["quantity"]) for row in sales)
    total_orders = len(sales)

    average_order_value = (
        total_revenue / total_orders if total_orders else 0
    )

    return {
        "total_revenue": round(total_revenue, 2),
        "total_orders": total_orders,
        "total_items": total_items,
        "average_order_value": round(average_order_value, 2)
    }


def group_revenue(sales, field):
    result = defaultdict(float)

    for row in sales:
        name = row.get(field) or "Unknown"
        result[name] += float(row.get("total_amount") or 0)

    return [
        {"name": name, "revenue": round(revenue, 2)}
        for name, revenue in sorted(
            result.items(),
            key=lambda item: item[1],
            reverse=True
        )
    ]


# ==========================================
# WEBSITE PAGE ROUTES
# ==========================================

@app.route("/")
def home():
    return render_template("index.html")


@app.route("/dashboard")
def dashboard():
    return render_template("dashboard.html")


@app.route("/products")
def products():
    return render_template("products.html")


@app.route("/sales")
def sales_page():
    return render_template("sales.html")


@app.route("/customers")
def customers():
    return render_template("customers.html")


@app.route("/insights")
def insights():
    return render_template("insights.html")


@app.route("/data")
def data():
    return render_template("data.html")


# ==========================================
# API STATUS
# ==========================================

@app.route("/api/status")
def status():
    return jsonify({
        "message": "Shoplytics API is running",
        "status": "success"
    })


# ==========================================
# SUMMARY API
# ==========================================

@app.route("/api/summary")
def summary():
    sales = load_sales()
    return jsonify(calculate_summary(sales))


# ==========================================
# CATEGORY SALES API
# ==========================================

@app.route("/api/category-sales")
def category_sales():
    sales = load_sales()
    result = group_revenue(sales, "category")

    return jsonify([
        {
            "category": item["name"],
            "revenue": item["revenue"]
        }
        for item in result
    ])


# ==========================================
# MONTHLY SALES API
# ==========================================

@app.route("/api/monthly-sales")
def monthly_sales():
    sales = load_sales()
    result = defaultdict(float)

    for row in sales:
        date_value = row.get("order_date")

        if date_value:
            month = str(date_value)[:7]
            result[month] += float(row.get("total_amount") or 0)

    sorted_months = sorted(result.items())

    return jsonify([
        {
            "month": month,
            "revenue": round(revenue, 2)
        }
        for month, revenue in sorted_months
    ])


# ==========================================
# TOP PRODUCTS API
# ==========================================

@app.route("/api/top-products")
def top_products():
    sales = load_sales()
    products = group_revenue(sales, "product_name")

    return jsonify([
        {
            "product_name": item["name"],
            "revenue": item["revenue"]
        }
        for item in products[:10]
    ])


# ==========================================
# PAYMENT ANALYSIS API
# ==========================================

@app.route("/api/payment-analysis")
def payment_analysis():
    sales = load_sales()
    payments = group_revenue(sales, "payment_method")

    return jsonify([
        {
            "payment_method": item["name"],
            "revenue": item["revenue"]
        }
        for item in payments
    ])


# ==========================================
# COMPLETE SALES DATA API
# ==========================================

@app.route("/api/sales")
def get_all_sales():
    sales = load_sales()
    return jsonify(sales)


# ==========================================
# RUN APPLICATION
# ==========================================

if __name__ == "__main__":
    app.run(debug=True, port=5000)
