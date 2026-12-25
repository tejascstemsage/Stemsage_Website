/* The products as first published. Edited in the admin panel; this copy shows only until that has loaded once. */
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
        shortTitle: "Yearlong Curriculum",
        price: null,
        isCourse: true,
        features: ["10 Hands-On Learning Activities", "Group-Based Robotics Kits", "Teacher Training & Orientation", "LMS Access & Digital Learning Resources", "Dedicated STEMSAGE Host Trainer", "School-Customized Curriculum"],
        tags: ["Robotics", "Physical AI", "STEM Education", "School Curriculum", "Robotics Kits", "Experiential Learning"],
    },
    {
        slug: "arduino-master-class",
        title: "Arduino Master Class",
        price: null,
        isCourse: true,
        features: ["20+ Hands-On Projects", "Electronics & Embedded Systems Fundamentals", "Arduino Programming & Circuit Design", "5-Phase Structured Learning Program", "Approximately 20 Hours of Training", "On-Campus Implementation", "Certificate-Based Learning Program"],
        tags: ["Arduino", "Robotics", "Electronics", "Embedded Systems", "Coding", "Automation"],
    },
];

export const formatPrice = (price) => (Number(price) > 0 ? `₹${Number(price).toLocaleString("en-IN")}` : "Enquire for Price");
