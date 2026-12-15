# Shoplytics – E-Commerce Sales Analysis

<p align="center">
  <strong>Transforming E-Commerce Data into Business Insights</strong>
</p>

<p align="center">
  <a href="https://shoplytics-viwy.onrender.com">Live Website</a>
</p>

## About the Project

Shoplytics is an E-Commerce Sales Analysis platform developed to transform sales data into meaningful business insights.

It helps users understand revenue performance, identify top-selling products, analyze customer purchasing behaviour, and explore sales trends through an interactive web dashboard.

## Key Features

- Interactive sales analytics dashboard.
- Revenue and order performance tracking.
- Product and category analysis.
- Customer purchasing analysis.
- Payment method analysis.
- Searchable sales transaction records.
- Business insights and recommendations.
- Supabase PostgreSQL database integration.
- Responsive web interface.

## Technologies Used

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Python, Flask |
| Database | Supabase PostgreSQL |
| Data Analysis | Pandas, NumPy |
| Visualization | Matplotlib, Seaborn, Chart.js |
| Deployment | Render |
| Version Control | Git, GitHub |

## Project Structure

```text
Shoplytics/
├── backend/
├── data/
├── frontend/
├── notebooks/
├── presentation/
├── supabase/
├── tests/
├── visualizations/
├── requirements.txt
├── README.md
└── Procfile
```

## Dataset Information

The project uses a synthetic e-commerce sales dataset containing order, customer, product, pricing, payment, location, and order-status information.

- Raw records: 1,205
- Cleaned records: 1,188
- Duplicate and inconsistent records were handled during preprocessing.
- Data is stored in Supabase PostgreSQL.

## Live Application

Explore the deployed application:

**https://shoplytics-viwy.onrender.com**

## Installation and Setup

1. Clone the repository:

```bash
git clone https://github.com/vedhuruparthi-varun-15/Shoplytics.git
```

2. Navigate into the project:

```bash
cd Shoplytics
```

3. Install dependencies:

```bash
pip install -r requirements.txt
```

4. Create a `.env` file in the project root and configure:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_key
```

5. Start the application:

```bash
py -m backend.app
```

6. Open:

```text
http://127.0.0.1:5000
```

## Project Objectives

- Collect and preprocess e-commerce sales data.
- Perform exploratory data analysis.
- Identify important sales trends and patterns.
- Store cleaned records in a relational database.
- Execute SQL queries for business analysis.
- Develop an interactive web application.
- Present useful insights through visualizations.

## Future Enhancements

- Real-time sales data integration.
- Advanced sales forecasting.
- Machine learning-based recommendations.
- Customer segmentation.
- Exportable analytical reports.

## Author and Contributors

Developed as an academic project for the Foundation of Data Engineering course.

