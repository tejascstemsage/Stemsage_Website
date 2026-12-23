/* The six products STEMSAGE promotes most, used by the home slider, the Products
   page and the Courses page. Prices and checkout links come from the database
   when the product is there (matched by title); the values here are the fallback. */
export const CATALOG = [
    {
        slug: "my-stem-box",
        title: "My STEM Box",
        price: 2999,
        features: ["20+ Hands-On STEM Activities", "5 Core Subjects Covered", "Step-by-Step Activity Manuals", "Self-Learning Video Tutorials"],
        tags: ["STEM", "Science", "Physics", "Chemistry", "Biology", "Math"],
    },
    {
        slug: "my-innovation-box",
        title: "My Innovation Box",
        price: 4999,
        features: ["200+ Buildable Projects", "40 Essential Components", "Digital Project Manuals", "Self-Learning Resources"],
        tags: ["Robotics", "IoT", "Electronics", "Arduino", "Programming"],
    },
    {
        slug: "smart-mont-lab",
        title: "Smart Mont Lab",
        price: null,
        features: ["20+ Big Activity Sets", "12 STEM Activities per Year for Each Grade", "Nursery, LKG & UKG Curriculum", "Child-Friendly Furniture & Learning Materials"],
        tags: ["Montessori", "Early Education", "STEM", "Lab Setup"],
    },
    {
        slug: "smart-maker-space",
        title: "Smart Maker Space",
        price: null,
        features: ["Dedicated Innovation & Maker Space Setup", "Robotics & Electronics Project Development", "IoT & Smart Technology Exploration", "3D Printing & Rapid Prototyping", "Customizable Lab Setup for Schools & Colleges"],
        tags: ["Schools", "Innovation", "Robotics and AI", "Lab Setup", "Engineering"],
    },
    {
        slug: "yearlong-robotics",
        title: "Yearlong Robotics & Physical AI Curriculum",
        short: "Yearlong Curriculum",
        price: null,
        course: true,
        features: ["10 Hands-On Learning Activities", "Group-Based Robotics Kits", "Teacher Training & Orientation", "LMS Access & Digital Learning Resources", "Dedicated STEMSAGE Host Trainer", "School-Customized Curriculum"],
        tags: ["Robotics", "Physical AI", "STEM Education", "School Curriculum", "Robotics Kits", "Experiential Learning"],
    },
    {
        slug: "arduino-master-class",
        title: "Arduino Master Class",
        price: null,
        course: true,
        features: ["20+ Hands-On Projects", "Electronics & Embedded Systems Fundamentals", "Arduino Programming & Circuit Design", "5-Phase Structured Learning Program", "Approximately 20 Hours of Training", "On-Campus Implementation", "Certificate-Based Learning Program"],
        tags: ["Arduino", "Robotics", "Electronics", "Embedded Systems", "Coding", "Automation"],
    },
];

export const productImage = (slug, small = false) => `/images/products/${slug}${small ? "-900" : ""}.webp`;
export const titleKey = (t = "") => t.toLowerCase().replace(/stemsage/g, "").replace(/masterclass/g, "master class").replace(/[^a-z0-9]+/g, " ").trim();
