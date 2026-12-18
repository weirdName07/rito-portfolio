import { profile, studies } from "./profile.js";

export const techStack = [
  { category: "Analysis", items: ["SQL", "Python", "Excel", "EDA", "Cohort analysis"] },
  { category: "Visualisation", items: ["Power BI", "Plotly Dash", "Matplotlib"] },
  { category: "Statistics", items: ["A/B testing", "Hypothesis testing", "Regression"] },
  { category: "Modelling", items: ["XGBoost", "Random forest", "SHAP"] },
  { category: "Data platforms", items: ["Databricks", "PySpark", "PostgreSQL", "Azure"] },
];

export const socials = [
  {
    id: 1,
    text: "GitHub",
    icon: "/icons/github.svg",
    image: "/images/github.jpg",
    bg: "#f4656b",
    link: "https://github.com/weirdName07",
  },
  {
    id: 3,
    text: "LinkedIn",
    icon: "/icons/linkedin.svg",
    bg: "#05b6f6",
    link: "https://www.linkedin.com/in/ritosuvra-ray/",
  },
];

export const gallery = [
  { name: "Rito at Mu Sigma", url: "/images/new-rito01.jpeg", focus: "50% 46%" },
  { name: "Rito with a microphone", url: "/images/gal1.jpg", focus: "50% 5%" },
  { name: "Bono", url: "/images/mydog-bono.jpeg", focus: "64% 78%" },
  { name: "Rito at AWS", url: "/images/new-rito02.jpeg", focus: "50% 59%" },
  { name: "Mirror selfie", url: "/images/new-rito03.jpeg", focus: "42% 34%" },
  { name: "Rito at night", url: "/images/rito02.jpg", focus: "50% 47%" },
];

const WORK_LOCATION = {
  id: 1, type: "work", name: "Work", icon: "/icons/work.svg", kind: "folder",
  children: Object.entries(studies).map(([id, study]) => ({
    id: Number(id), name: study.name, icon: "/images/folder.png", kind: "folder",
    children: [{
      id: 1, name: "Project Summary.txt", icon: "/images/txt.png", kind: "file",
      fileType: "txt", description: study.description,
    }],
  })),
};

const ABOUT_LOCATION = {
  id: 2,
  type: "about",
  name: "About me",
  icon: "/icons/info.svg",
  kind: "folder",
  children: [
    ...gallery.map((photo, index) => ({
      id: index + 1,
      name: photo.name + "." + photo.url.split(".").pop(),
      icon: "/images/image.png",
      kind: "file",
      fileType: "img",
      imageUrl: photo.url,
    })),
    {
      id: gallery.length + 1,
      name: "about-me.txt",
      icon: "/images/txt.png",
      kind: "file",
      fileType: "txt",
      subtitle: "Ritosuvra Ray · Data Analyst",
      image: profile.image,
      description: [profile.bio, profile.story, profile.interests, ...profile.timeline.map(item => item.where + " · " + item.when + "\n" + item.detail)],
    },
  ],
};

const RESUME_LOCATION = {
  id: 3,
  type: "resume",
  name: "Resume",
  icon: "/icons/file.svg",
  kind: "folder",
  children: [
    {
      id: 1,
      name: "Resume.pdf",
      icon: "/images/pdf.png",
      kind: "file",
      fileType: "pdf",
      href: "/files/resume-DA.pdf",
    },
  ],
};

const TRASH_LOCATION = {
  id: 4,
  type: "trash",
  name: "Trash",
  icon: "/icons/trash.svg",
  kind: "folder",
  children: [
    ["final_FINAL_v17.txt", "Replaced by final_FINAL_v17_use_this_one.txt. Last modified four minutes ago."],
    ["meeting-notes.txt", "We agreed the meeting could’ve been an email. Follow-up meeting scheduled for Monday."],
    ["perfect-model.txt", "100% accuracy on the first run. Turns out I’d left the answer in the training data."],
  ].map(([name, joke], i) => ({
    id: i + 1, name, kind: "file", fileType: "txt", icon: "/images/txt.png", description: [joke],
  })),
};

export const locations = {
  work: WORK_LOCATION,
  about: ABOUT_LOCATION,
  resume: RESUME_LOCATION,
  trash: TRASH_LOCATION,
};
