export const profile = {
  name: "Ritosuvra Ray",
  role: "Data Analyst",
  email: "rritosuvra@gmail.com",
  image: "/images/rito02.jpg",
  bio: "I use SQL, Python and Power BI to investigate customer churn, workforce trends and financial risk. I like starting with a decision someone needs to make, then finding the evidence that would change it.",
  timeline: [
    { where: "Mu Sigma", when: "Jun 2025 – Jun 2026", title: "Trainee Decision Scientist",
      detail: "I built statistical models and A/B testing pipelines in Python that cut analysis turnaround by 40%. I designed a Power BI dashboard for weekly decisions across three teams and assessed data quality for a Fortune 500 client’s unified data model." },
    { where: "New Horizon College of Engineering", when: "Dec 2021 – Jun 2025",
      title: "BE in Computer Science and Engineering",
      detail: "I studied computer science and engineering in Bengaluru." },
  ],
};

export const featured = {
  name: "ATLAS",
  description: "Explore market trends, compare equities and review company financials in my interactive markets dashboard.",
  demo: "https://atlas-teal-one.vercel.app/",
  repo: "https://github.com/weirdName07/ATLAS",
  image: "/images/atlas.jpg",
};

export const studies = {
  1: {
    name: "Customer Churn & Revenue",
    date: "November 2025",
    goal: "Which customers are likely to leave, and how much revenue is at risk?",
    flow: ["500K+ records", "Cohort analysis", "XGBoost", "Power BI"],
    decision: "I combined churn risk with customer lifetime value to prioritise retention outreach. The model reached 89% prediction accuracy. I evaluated experiments separately to assess how customers responded to pricing and engagement changes.",
    description: [
      "I analysed over 500,000 interaction, transaction and engagement records to identify patterns in churn across customer segments.",
      "I used Python, SQL and Databricks to build cohorts and evaluate A/B tests. An XGBoost ensemble achieved 89% churn prediction accuracy.",
      "The Power BI dashboard shows churn drivers, lifetime value, retention forecasts and revenue at risk.",
    ],
  },
  2: {
    name: "Workforce Attrition",
    date: "March 2026",
    goal: "Which groups of employees face the greatest risk of leaving?",
    flow: ["5K+ employees", "Risk models", "SHAP", "Workforce planning"],
    decision: "I compared promotion history, pay and survey responses across employee groups. The model achieved a ROC-AUC of 0.87. SHAP rankings helped HR see which factors contributed to predictions without treating those associations as causes.",
    description: [
      "I analysed over 5,000 employee records across departments, locations and tenure groups. I compared XGBoost, logistic regression and random forest models.",
      "I used SHAP to explain the importance of different factors and built dashboards for workforce planning and retention forecasts.",
      "Automated ingestion and validation in Python reduced reporting latency by approximately 70%.",
    ],
  },
  3: {
    name: "Financial Reporting & Risk",
    date: "April 2026",
    goal: "How can finance teams spot unusual transactions and get reliable reports sooner?",
    flow: ["1M+ transactions", "SQL checks", "Delta Lake", "Power BI"],
    decision: "I added reconciliation and anomaly checks to reduce pipeline failures by about 60%. Partitioning and tuning the reporting queries brought wait times down from hours to under five minutes.",
    description: [
      "I analysed over one million financial transactions for revenue trends, fraud indicators and counterparty exposure.",
      "I transformed raw records into validated tables and reporting models using SQL, Databricks and a bronze, silver and gold architecture.",
      "Power BI reports track profit and loss, transaction volume and risk. Optimised queries run in under five minutes.",
    ],
    repo: "https://github.com/weirdName07/fin-data-pipeline",
  },
};
