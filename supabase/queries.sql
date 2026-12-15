
-- QUERY 1: Total Sales and Revenue
SELECT
    COUNT(*) AS total_orders,
    SUM(quantity) AS total_items_sold,
    SUM(total_amount) AS total_revenue,
    ROUND(AVG(total_amount), 2) AS average_order_value
FROM public.sales;


-- QUERY 2: Sales by Product Category
SELECT
    category,
    COUNT(*) AS total_orders,
    SUM(quantity) AS total_quantity,
    SUM(total_amount) AS total_revenue
FROM public.sales
GROUP BY category
ORDER BY total_revenue DESC;


-- QUERY 3: Monthly Revenue
SELECT
    TO_CHAR(order_date, 'YYYY-MM') AS month,
    COUNT(*) AS total_orders,
    SUM(total_amount) AS monthly_revenue
FROM public.sales
GROUP BY TO_CHAR(order_date, 'YYYY-MM')
ORDER BY month;


-- QUERY 4: Top 10 Selling Products
SELECT
    product_id,
    product_name,
    category,
    SUM(quantity) AS total_quantity_sold,
    SUM(total_amount) AS total_revenue
FROM public.sales
GROUP BY product_id, product_name, category
ORDER BY total_quantity_sold DESC
LIMIT 10;


-- QUERY 5: Payment Method Analysis
SELECT
    payment_method,
    COUNT(*) AS total_orders,
    SUM(quantity) AS total_items_sold,
    SUM(total_amount) AS total_revenue
FROM public.sales
GROUP BY payment_method
ORDER BY total_revenue DESC;
