export const profile = {
  name: "Ritosuvra Ray",
  role: "Software Engineer",
  email: "rritosuvra@gmail.com",
  image: "/images/rito02.jpg",
  bio: "I build tools for people who need to make sense of a lot of data. I work across React interfaces, Python services and the infrastructure that keeps them running.",
  timeline: [
    { where: "Mu Sigma", when: "Jun 2025 – Jun 2026", title: "Trainee Decision Scientist",
      detail: "I built a React and Flask application that three teams used for weekly decisions. I also deployed a PyTorch inference service and automated builds and tests for two applications with GitLab CI/CD." },
    { where: "New Horizon College of Engineering", when: "Dec 2021 – Jun 2025",
      title: "BE in Computer Science and Engineering",
      detail: "I studied computer science and engineering in Bengaluru. During my degree, I built a traffic monitoring dashboard that turns video into congestion alerts." },
  ],
};

export const featured = {
  name: "ATLAS",
  description: "Try my AI terminal in your browser.",
  demo: "https://atlas-teal-one.vercel.app/",
  repo: "https://github.com/weirdName07/ATLAS",
};

export const studies = {
  1: {
    date: "March 2026",
    goal: "How can a team find an answer across 25,000 documents without waiting for the entire collection to be processed again?",
    flow: ["Documents", "Embeddings", "Vector search", "React results"],
    decision: "I separated ingestion and embedding from live queries. Each service can be deployed independently, and retrieval takes less than a second.",
  },
  2: {
    date: "January 2026",
    goal: "How do you keep one continuous view of moving objects when live feeds arrive at different rates?",
    flow: ["Live feeds", "NATS JetStream", "PostGIS + Redis", "WebSockets"],
    decision: "I used a cache for the latest state and kept the history in TimescaleDB. Track stitching connects updates when an object briefly disappears from a feed.",
    repo: "https://github.com/weirdName07/SENT1NEL",
  },
  3: {
    date: "November 2025",
    goal: "How can designers find the latest approved version of an asset without searching through folders?",
    flow: ["React upload", "FastAPI", "S3 + PostgreSQL", "Review"],
    decision: "I kept the original files in S3 and made tags, versions and review status searchable in PostgreSQL. That way reviewers could trace a decision back to a specific version.",
  },
  4: {
    date: "October 2024",
    goal: "How can an operator spot congestion without watching every video feed?",
    flow: ["Video", "YOLO", "Flask API", "React alerts"],
    decision: "I turned detections into vehicle counts and compared traffic density against thresholds so the dashboard could flag congestion as it happened.",
  },
};
