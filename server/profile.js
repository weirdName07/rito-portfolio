export const profile = {
  name: "Ritosuvra Ray",
  role: "Data Analyst",
  email: "rritosuvra@gmail.com",
  image: "/images/rito02.jpg",
  location: "Bengaluru, Karnataka, India",
  bio: "Hey, I’m Rito. I’m a little obsessed with how AI is changing what we can build. Give me a dashboard and I’ll probably spend the next hour asking why one number looks off.",
  story: "At Mu Sigma, I got to do that for a living. These days I’m just as likely to be digging into why customers leave as I am to be building a markets terminal. I also write about the stuff I can’t stop thinking about, like why your Swiggy order might be late even when the rider is on time.",
  interests: "Outside work, I’m a bit of a geopolitics nut. I can lose an evening following a shipping route on a map and figuring out why a decision made thousands of kilometres away shows up in a price chart.",
  linkedin: {
    image: "/images/rito-linkedin.jpeg",
    headline: "Mu Sigma Inc.",
    about: "Obsessed with how AI is changing the way we build and create.",
    connections: "500+ connections",
    activity: "For my Airtribe product capstone, I explored why learners on Seekho didn’t come back after week one. I looked at the funnel, survey responses and habit formation, then proposed a personalised learning path and a next lesson queue.",
  },
  books: [
    { title: "A Little Life", by: "Hanya Yanagihara", note: "Four friends in New York. I keep coming back to how much of a friend’s life you can miss, even when you’re there for years." },
    { title: "The Ultimate Goal", by: "Vikram Sood", note: "I’m reading this with the news open. Who gets to frame a story first, and how does that shape what the rest of us believe?" },
  ],
  now: [
    ["AI research assistants", "I’m exploring how to make ATLAS show the exact filing behind a financial answer. I want to know when a model has mixed up fiscal years or units.", 4],
    ["Retrieval and evaluation", "I’m comparing semantic search with keyword search. The fun bit is writing questions where a model should say it doesn’t know, then measuring how often it actually does.", 5],
    ["Geopolitics and maps", "I’m interested in what a change in shipping patterns can tell us about a trade route. I’m thinking through how to separate a real disruption from a gap in the feed.", 6],
    ["Agents and SQL", "Can an agent explain its join, check the row count and catch a duplicated customer before it writes a confident summary? That’s the kind of AI workflow I want to build.", 1],
  ],
  log: [
    ["December 2026","How should an AI sound like me?", "I’m trying to get my portfolio assistant to answer a follow-up without repeating my entire résumé. The interesting test is what it says when it doesn’t know."],
    ["August 2026","Two clocks, one delivery", "Writing about Swiggy made me think about how often an average hides the part of an order that actually kept you waiting."],
  ],
  timeline: [
    { where: "Mu Sigma", when: "Jun 2025 – Jun 2026", title: "Trainee Decision Scientist",
      detail: "I built statistical models and A/B testing pipelines in Python that cut analysis turnaround by 40%. I designed a Power BI dashboard for weekly decisions across three teams and assessed data quality for a Fortune 500 client’s unified data model." },
    { where: "New Horizon College of Engineering", when: "Dec 2021 – Jun 2025",
      title: "BE in Computer Science and Engineering",
      detail: "I graduated with First Class with Distinction and a grade of 8.5+. I founded HealthXcel Club and served as its treasurer. I was also treasurer of the Media Club, a member of the IEEE Computer Society and part of the core team for Sargam 2024, NHCE’s annual intercollegiate festival." },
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
  4: {
    name: "ATLAS",
    date: "December 2026",
    goal: "What’s moving the market, and what would I want to check before trusting the story?",
    flow: ["Market data", "Price history", "Financials", "AI chat"],
    decision: "I put price charts, company financials and market news next to a conversational research tool so I could check the numbers behind an answer.",
    description: [featured.description, "The ATLAS terminal brings market data, company analysis and AI chat together in a browser."],
    repo: featured.repo, demo: featured.demo,
  },
  5: {
    name: "Enterprise RAG Web Application",
    description: [
      "Full-stack AI knowledge retrieval platform using React and FastAPI. Indexed 25,000+ documents with sub-second retrieval using LangChain and a vector DB.",
      "Decomposed ingestion, embedding, retrieval, and generation into microservices and containerized services for reliable deployments.",
    ],
    date: "March 2026",
    goal: "How can a team find an answer across 25,000 documents without waiting for the entire collection to be processed again?",
    flow: ["Documents", "Embeddings", "Vector search", "React results"],
    decision: "I separated ingestion and embedding from live queries. Each service can be deployed independently, and retrieval takes less than a second.",
  },
  6: {
    name: "SENT1NEL · Real-Time Geospatial Intelligence Engine",
    description: [
      "Real-time platform ingesting aircraft, satellite, marine, weather, and seismic streams. Built event-driven APIs with FastAPI and WebSockets.",
      "Used TimescaleDB/PostGIS for spatiotemporal storage, Redis for caching, and NATS JetStream for resilient streaming.",
    ],
    date: "January 2026",
    goal: "How do you keep one continuous view of moving objects when live feeds arrive at different rates?",
    flow: ["Live feeds", "NATS JetStream", "PostGIS + Redis", "WebSockets"],
    decision: "I used a cache for the latest state and kept the history in TimescaleDB. Track stitching connects updates when an object briefly disappears from a feed.",
    repo: "https://github.com/weirdName07/SENT1NEL",
  },
  7: {
    name: "Digital Asset Management Platform",
    description: [
      "Cloud-native DAM with React frontend, FastAPI backend, AWS S3 for storage, and PostgreSQL for metadata.",
      "Implemented tagging, filtering, version tracking, and approval workflows. I used Docker to package the platform for CI/CD.",
    ],
    date: "November 2025",
    goal: "How can designers find the latest approved version of an asset without searching through folders?",
    flow: ["React upload", "FastAPI", "S3 + PostgreSQL", "Review"],
    decision: "I kept the original files in S3 and made tags, versions and review status searchable in PostgreSQL. That way reviewers could trace a decision back to a specific version.",
  },
  8: {
    name: "AI-Driven Traffic Management Web App",
    description: [
      "Integrated YOLO vehicle detection with Flask backend and React dashboard to provide real-time congestion insights and automated alerts.",
      "Built end-to-end pipeline for live video processing, inference, and alerting with production-ready UI and APIs.",
    ],
    date: "October 2024",
    goal: "How can an operator spot congestion without watching every video feed?",
    flow: ["Video", "YOLO", "Flask API", "React alerts"],
    decision: "I turned detections into vehicle counts and compared traffic density against thresholds so the dashboard could flag congestion as it happened.",
  },
  9: {
    name: "Self-Service Analytics Platform",
    date: "March 2026",
    goal: "Can someone explore a report without asking an analyst for a fresh export?",
    flow: ["PostgreSQL", "Python", "REST APIs", "Plotly Dash"],
    decision: "I built a reporting platform where the dashboard and API work from the same underlying data.",
    description: ["A self-service analytics and reporting platform built with Python, PostgreSQL, REST APIs and Plotly Dash."],
    repo: "https://github.com/weirdName07/analytics-platform",
  },
};
