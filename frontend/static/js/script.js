// ==========================================
// SHOPLYTICS - E-COMMERCE ANALYTICS
// Main JavaScript File
// ==========================================

const API = {
    summary: "/api/summary",
    categories: "/api/category-sales",
    monthly: "/api/monthly-sales",
    products: "/api/top-products",
    payments: "/api/payment-analysis",
    sales: "/api/sales"
};

let allSales = [];
let charts = {};

const formatINR = (value) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(Number(value) || 0);

const formatNumber = (value) =>
    new Intl.NumberFormat("en-IN").format(Number(value) || 0);

const escapeHTML = (value) =>
    String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);

async function fetchData(url) {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`API request failed: ${url}`);
    }

    return response.json();
}

function showMessage(elementId, message) {
    const element = document.getElementById(elementId);

    if (element) {
        element.innerHTML = `<tr><td colspan="12">${escapeHTML(message)}</td></tr>`;
    }
}

function createChart(id, type, labels, values, label) {
    const canvas = document.getElementById(id);

    if (!canvas || typeof Chart === "undefined") return;

    if (charts[id]) {
        charts[id].destroy();
    }

    charts[id] = new Chart(canvas, {
        type,
        data: {
            labels,
            datasets: [{
                label,
                data: values,
                backgroundColor: [
                    "#8b5cf6",
                    "#06b6d4",
                    "#f59e0b",
                    "#10b981",
                    "#ec4899",
                    "#6366f1",
                    "#f97316",
                    "#14b8a6"
                ],
                borderColor: "#8b5cf6",
                borderWidth: 2,
                borderRadius: type === "bar" ? 7 : 0,
                tension: 0.4,
                fill: type === "line"
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: type === "doughnut" || type === "pie",
                    labels: { color: "#cbd5e1" }
                }
            },
            scales: type === "doughnut" || type === "pie" ? {} : {
                x: {
                    ticks: { color: "#94a3b8" },
                    grid: { color: "rgba(148,163,184,0.08)" }
                },
                y: {
                    ticks: {
                        color: "#94a3b8",
                        callback: value => formatNumber(value)
                    },
                    grid: { color: "rgba(148,163,184,0.08)" }
                }
            }
        }
    });
}

function getValue(row, key) {
    return Number(row[key]) || 0;
}

function groupByRevenue(rows, key) {
    const result = {};

    rows.forEach(row => {
        const name = row[key] || "Unknown";
        result[name] = (result[name] || 0) + getValue(row, "total_amount");
    });

    return Object.entries(result)
        .map(([name, revenue]) => ({ name, revenue }))
        .sort((a, b) => b.revenue - a.revenue);
}

function setText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
}

// Corrected status classes to match style.css
function statusBadge(status) {
    const value = String(status || "Unknown").toLowerCase();

    let className = "status-pending";

    if (value.includes("deliver") || value.includes("complete")) {
        className = "status-delivered";
    } else if (value.includes("cancel")) {
        className = "status-cancelled";
    }

    return `<span class="status-badge ${className}">${escapeHTML(status || "Unknown")}</span>`;
}

// ==========================================
// LOAD COMMON DATA
// ==========================================

async function loadAllSales() {
    if (allSales.length) return allSales;

    allSales = await fetchData(API.sales);
    return allSales;
}

// ==========================================
// DASHBOARD
// ==========================================

async function loadDashboard() {
    const summary = await fetchData(API.summary);

    setText("totalRevenue", formatINR(summary.total_revenue));
    setText("totalOrders", formatNumber(summary.total_orders));
    setText("totalItems", formatNumber(summary.total_items));
    setText("averageOrder", formatINR(summary.average_order_value));

    const monthly = await fetchData(API.monthly);
    createChart(
        "monthlyChart",
        "line",
        monthly.map(x => x.month),
        monthly.map(x => x.revenue),
        "Monthly Revenue"
    );

    const categories = await fetchData(API.categories);
    createChart(
        "categoryChart",
        "doughnut",
        categories.map(x => x.category),
        categories.map(x => x.revenue),
        "Category Revenue"
    );

    const products = await fetchData(API.products);
    createChart(
        "productChart",
        "bar",
        products.map(x => x.product_name),
        products.map(x => x.revenue),
        "Product Revenue"
    );

    const payments = await fetchData(API.payments);
    createChart(
        "paymentChart",
        "doughnut",
        payments.map(x => x.payment_method),
        payments.map(x => x.revenue),
        "Payment Revenue"
    );

    const sales = await loadAllSales();

    const productRows = groupByRevenue(sales, "product_name").slice(0, 5);

    const productTable = document.getElementById("productTable");

    if (productTable) {
        productTable.innerHTML = productRows.map((item, index) => `
            <tr>
                <td>${index + 1}</td>
                <td>${escapeHTML(item.name)}</td>
                <td>${formatINR(item.revenue)}</td>
            </tr>
        `).join("");
    }

    const salesTable = document.getElementById("salesTable");

    if (salesTable) {
        salesTable.innerHTML = [...sales]
            .sort((a, b) => new Date(b.order_date) - new Date(a.order_date))
            .slice(0, 7)
            .map(row => `
                <tr>
                    <td>${escapeHTML(row.order_id)}</td>
                    <td>${escapeHTML(row.customer_id)}</td>
                    <td>${formatINR(row.total_amount)}</td>
                    <td>${statusBadge(row.order_status)}</td>
                </tr>
            `).join("");
    }
}

// ==========================================
// PRODUCTS PAGE
// ==========================================

async function loadProducts() {
    const sales = await loadAllSales();
    const products = groupByRevenue(sales, "product_name");

    setText("productCount", formatNumber(products.length));
    setText("productItems", formatNumber(
        sales.reduce((sum, row) => sum + getValue(row, "quantity"), 0)
    ));
    setText("categoryCount", formatNumber(
        new Set(sales.map(row => row.category)).size
    ));

    createChart(
        "productRankingChart",
        "bar",
        products.slice(0, 10).map(x => x.name),
        products.slice(0, 10).map(x => x.revenue),
        "Product Revenue"
    );

    const categories = groupByRevenue(sales, "category");

    createChart(
        "productCategoryChart",
        "doughnut",
        categories.map(x => x.name),
        categories.map(x => x.revenue),
        "Category Revenue"
    );

    function renderProducts(search = "") {
        const filtered = products.filter(item =>
            item.name.toLowerCase().includes(search.toLowerCase())
        );

        setText("productTableCount", `${filtered.length} products`);

        const table = document.getElementById("allProductsTable");

        if (table) {
            table.innerHTML = filtered.map((item, index) => `
                <tr>
                    <td>${index + 1}</td>
                    <td>${escapeHTML(item.name)}</td>
                    <td>${formatINR(item.revenue)}</td>
                </tr>
            `).join("");
        }
    }

    renderProducts();

    document.getElementById("productSearch")?.addEventListener("input", event => {
        renderProducts(event.target.value);
    });

    const best = products[0];

    setText(
        "productInsight",
        best ? `${best.name} is the highest-revenue product in this dataset.` : "No product data available."
    );
}

// ==========================================
// SALES PAGE
// ==========================================

async function loadSalesPage() {
    const sales = await loadAllSales();

    const revenue = sales.reduce((sum, row) => sum + getValue(row, "total_amount"), 0);

    setText("salesRevenue", formatINR(revenue));
    setText("salesOrders", formatNumber(sales.length));
    setText("salesAverage", formatINR(revenue / (sales.length || 1)));

    const monthly = await fetchData(API.monthly);
    createChart(
        "salesMonthlyChart",
        "line",
        monthly.map(x => x.month),
        monthly.map(x => x.revenue),
        "Monthly Sales"
    );

    const payments = await fetchData(API.payments);
    createChart(
        "salesPaymentChart",
        "doughnut",
        payments.map(x => x.payment_method),
        payments.map(x => x.revenue),
        "Payment Methods"
    );

    const statuses = {};
    sales.forEach(row => {
        const status = row.order_status || "Unknown";
        statuses[status] = (statuses[status] || 0) + 1;
    });

    createChart(
        "orderStatusChart",
        "doughnut",
        Object.keys(statuses),
        Object.values(statuses),
        "Order Status"
    );

    let page = 1;
    const pageSize = 10;

    function renderSales() {
        const search = document.getElementById("salesSearch")?.value.toLowerCase() || "";
        const status = document.getElementById("salesStatusFilter")?.value || "";

        const filtered = sales.filter(row => {
            const matchesSearch = [
                row.order_id,
                row.customer_id,
                row.product_name,
                row.city
            ].some(value => String(value || "").toLowerCase().includes(search));

            const matchesStatus = !status || row.order_status === status;

            return matchesSearch && matchesStatus;
        });

        const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
        page = Math.min(page, totalPages);

        const start = (page - 1) * pageSize;

        const table = document.getElementById("salesTransactionsTable");

        if (table) {
            table.innerHTML = filtered.slice(start, start + pageSize).map(row => `
                <tr>
                    <td>${escapeHTML(row.order_id)}</td>
                    <td>${escapeHTML(row.order_date)}</td>
                    <td>${escapeHTML(row.customer_id)}</td>
                    <td>${escapeHTML(row.product_name)}</td>
                    <td>${formatINR(row.total_amount)}</td>
                    <td>${statusBadge(row.order_status)}</td>
                </tr>
            `).join("");
        }

        setText("salesCount", `${filtered.length} transactions`);
        setText("salesPageInfo", `Page ${page} of ${totalPages}`);

        const previous = document.getElementById("salesPrevBtn");
        const next = document.getElementById("salesNextBtn");

        if (previous) previous.disabled = page <= 1;
        if (next) next.disabled = page >= totalPages;
    }

    document.getElementById("salesSearch")?.addEventListener("input", () => {
        page = 1;
        renderSales();
    });

    document.getElementById("salesStatusFilter")?.addEventListener("change", () => {
        page = 1;
        renderSales();
    });

    document.getElementById("salesPrevBtn")?.addEventListener("click", () => {
        page--;
        renderSales();
    });

    document.getElementById("salesNextBtn")?.addEventListener("click", () => {
        page++;
        renderSales();
    });

    renderSales();
}

// ==========================================
// CUSTOMERS PAGE
// ==========================================

async function loadCustomers() {
    const sales = await loadAllSales();
    const customers = {};

    sales.forEach(row => {
        const id = row.customer_id || "Unknown";

        if (!customers[id]) {
            customers[id] = {
                id,
                revenue: 0,
                orders: 0,
                city: row.city || "Unknown"
            };
        }

        customers[id].revenue += getValue(row, "total_amount");
        customers[id].orders++;
    });

    const customerList = Object.values(customers)
        .sort((a, b) => b.revenue - a.revenue);

    const totalRevenue = customerList.reduce((sum, x) => sum + x.revenue, 0);

    setText("totalCustomers", formatNumber(customerList.length));
    setText("customerRevenue", formatINR(totalRevenue));
    setText("customerAverage", formatINR(totalRevenue / (customerList.length || 1)));

    const cities = groupByRevenue(sales, "city");

    createChart(
        "customerCityChart",
        "bar",
        cities.map(x => x.name),
        cities.map(x => x.revenue),
        "City Revenue"
    );

    const topCustomers = customerList.slice(0, 10);

    createChart(
        "customerPurchaseChart",
        "bar",
        topCustomers.map(x => x.id),
        topCustomers.map(x => x.revenue),
        "Customer Revenue"
    );

    function renderCustomers(search = "") {
        const filtered = customerList.filter(x =>
            x.id.toLowerCase().includes(search.toLowerCase()) ||
            x.city.toLowerCase().includes(search.toLowerCase())
        );

        setText("customerCount", `${filtered.length} customers`);

        const table = document.getElementById("customerTable");

        if (table) {
            table.innerHTML = filtered.map((x, index) => `
                <tr>
                    <td>${index + 1}</td>
                    <td>${escapeHTML(x.id)}</td>
                    <td>${escapeHTML(x.city)}</td>
                    <td>${x.orders}</td>
                    <td>${formatINR(x.revenue)}</td>
                </tr>
            `).join("");
        }
    }

    renderCustomers();

    document.getElementById("customerSearch")?.addEventListener("input", event => {
        renderCustomers(event.target.value);
    });

    const topCustomer = customerList[0];

    setText(
        "customerInsight",
        topCustomer ? `${topCustomer.id} is the highest-spending customer in this dataset.` : "No customer data available."
    );
}

// ==========================================
// INSIGHTS PAGE
// ==========================================

async function loadInsights() {
    const sales = await loadAllSales();
    const categories = groupByRevenue(sales, "category");
    const products = groupByRevenue(sales, "product_name");
    const payments = groupByRevenue(sales, "payment_method");
    const months = await fetchData(API.monthly);

    const revenue = sales.reduce((sum, row) => sum + getValue(row, "total_amount"), 0);

    setText("insightRevenue", formatINR(revenue));
    setText("bestCategory", categories[0]?.name || "N/A");
    setText("bestProduct", products[0]?.name || "N/A");

    setText("revenueFinding", `Total recorded revenue is ${formatINR(revenue)}.`);
    setText("productFinding", products[0] ? `${products[0].name} leads product revenue with ${formatINR(products[0].revenue)}.` : "No product data available.");
    setText("categoryFinding", categories[0] ? `${categories[0].name} is the leading category by revenue.` : "No category data available.");
    setText("paymentFinding", payments[0] ? `${payments[0].name} generates the highest payment-method revenue.` : "No payment data available.");

    createChart(
        "insightCategoryChart",
        "doughnut",
        categories.map(x => x.name),
        categories.map(x => x.revenue),
        "Category Revenue"
    );

    createChart(
        "insightMonthlyChart",
        "line",
        months.map(x => x.month),
        months.map(x => x.revenue),
        "Monthly Revenue"
    );

    const recommendations = [
        "Monitor the highest-revenue product and maintain sufficient stock.",
        "Study the leading product category to identify opportunities for growth.",
        "Compare monthly revenue to identify seasonal sales patterns.",
        "Review payment-method usage when planning checkout improvements."
    ];

    const container = document.getElementById("recommendationsList");

    if (container) {
        container.innerHTML = recommendations.map((item, index) => `
            <div class="recommendation-item">
                <span>${index + 1}</span>
                <p>${escapeHTML(item)}</p>
            </div>
        `).join("");
    }
}

// ==========================================
// DATA EXPLORER PAGE
// ==========================================

async function loadDataPage() {
    const sales = await loadAllSales();

    setText("dataTotalRecords", formatNumber(sales.length));
    setText("dataStatus", "Connected");

    const categoryFilter = document.getElementById("dataCategoryFilter");

    if (categoryFilter) {
        const categories = [...new Set(sales.map(x => x.category).filter(Boolean))];

        categoryFilter.innerHTML =
            '<option value="">All Categories</option>' +
            categories.map(x => `<option value="${escapeHTML(x)}">${escapeHTML(x)}</option>`).join("");
    }

    let page = 1;
    const pageSize = 10;

    function renderData() {
        const search = document.getElementById("dataSearch")?.value.toLowerCase() || "";
        const category = categoryFilter?.value || "";

        const filtered = sales.filter(row => {
            const matchesSearch = Object.values(row).some(value =>
                String(value ?? "").toLowerCase().includes(search)
            );

            return matchesSearch && (!category || row.category === category);
        });

        const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
        page = Math.min(page, totalPages);

        const start = (page - 1) * pageSize;

        const table = document.getElementById("dataTable");

        if (table) {
            table.innerHTML = filtered.slice(start, start + pageSize).map(row => `
                <tr>
                    <td>${escapeHTML(row.order_id)}</td>
                    <td>${escapeHTML(row.order_date)}</td>
                    <td>${escapeHTML(row.customer_id)}</td>
                    <td>${escapeHTML(row.product_id)}</td>
                    <td>${escapeHTML(row.product_name)}</td>
                    <td>${escapeHTML(row.category)}</td>
                    <td>${escapeHTML(row.quantity)}</td>
                    <td>${formatINR(row.unit_price)}</td>
                    <td>${formatINR(row.total_amount)}</td>
                    <td>${escapeHTML(row.payment_method)}</td>
                    <td>${escapeHTML(row.city)}</td>
                    <td>${escapeHTML(row.order_status)}</td>
                </tr>
            `).join("");
        }

        setText("dataRecordCount", `${filtered.length} records`);
        setText("dataPageInfo", `Page ${page} of ${totalPages}`);

        const previous = document.getElementById("dataPrevBtn");
        const next = document.getElementById("dataNextBtn");

        if (previous) previous.disabled = page <= 1;
        if (next) next.disabled = page >= totalPages;
    }

    document.getElementById("dataSearch")?.addEventListener("input", () => {
        page = 1;
        renderData();
    });

    categoryFilter?.addEventListener("change", () => {
        page = 1;
        renderData();
    });

    document.getElementById("dataPrevBtn")?.addEventListener("click", () => {
        page--;
        renderData();
    });

    document.getElementById("dataNextBtn")?.addEventListener("click", () => {
        page++;
        renderData();
    });

    renderData();
}

// ==========================================
// PAGE INITIALIZATION
// ==========================================

async function initializePage() {
    try {
        const path = window.location.pathname;

        if (path === "/dashboard") {
            await loadDashboard();
        } else if (path === "/products") {
            await loadProducts();
        } else if (path === "/sales") {
            await loadSalesPage();
        } else if (path === "/customers") {
            await loadCustomers();
        } else if (path === "/insights") {
            await loadInsights();
        } else if (path === "/data") {
            await loadDataPage();
        }
    } catch (error) {
        console.error("Shoplytics loading error:", error);
        alert("Unable to load website data. Please check the Flask backend and API routes.");
    }
}

document.addEventListener("DOMContentLoaded", () => {
    initializePage();

    document.getElementById("refreshBtn")?.addEventListener("click", () => {
        allSales = [];
        Object.values(charts).forEach(chart => chart.destroy());
        charts = {};
        initializePage();
    });
});