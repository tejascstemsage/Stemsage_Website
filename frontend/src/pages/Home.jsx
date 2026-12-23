import Footer from "../components/common/Footer";

// Redesigned Homepage Sections below Hero

import HeroSection from "../components/home/HeroSection";
import LearningEcosystem from "../components/home/LearningEcosystem";
import WhatWeProvide from "../components/home/WhatWeProvide";
import OurProducts from "../components/home/OurProducts";
import StemsageImpact from "../components/home/StemsageImpact";
import BookDemoWorkshop from "../components/home/BookDemoWorkshop";
import StemTeachingJourney from "../components/home/StemTeachingJourney";
import Associations from "../components/home/Associations";
import SessionMoments from "../components/home/SessionMoments";
import NewsHighlights from "../components/home/NewsHighlights";


function Home() {
    return (
        <main className="w-full overflow-x-hidden bg-[var(--bg-primary)]">
            {/* =========================================================
                HERO — 4 slides + red technology strip
                (edit slides in components/home/HeroSection.jsx)
            ========================================================== */}
            <HeroSection />

            {/* =========================================================
                SECTION 2 — WHAT WE PROVIDE
            ========================================================== */}
            {/* END-TO-END LEARNING ECOSYSTEM */}
            <LearningEcosystem />

            <WhatWeProvide />

            {/* =========================================================
                SECTION — OUR PRODUCTS
            ========================================================== */}
            <OurProducts />

            {/* =========================================================
                SECTION 3 — STEMSAGE IMPACT / STATISTICS
            ========================================================== */}
            <StemsageImpact />

            {/* TEACHER TRAINING — three steps */}
            <StemTeachingJourney />

            {/* BOOK A DEMO — request form (#book-demo) */}
            <BookDemoWorkshop />

            {/* NEWS & HIGHLIGHTS */}
            <NewsHighlights />

            {/* =========================================================
                SECTION 7 — ASSOCIATIONS
            ========================================================== */}
            <Associations />

            {/* MOMENTS — real session photos */}
            <SessionMoments />

            {/* TESTIMONIALS — hidden until we have real quotes about STEMSAGE, given with
                permission. To bring it back: import TestimonialsSection from
                "../components/home/TestimonialsSection" and place it here. */}

            {/* =========================================================
                FOOTER
            ========================================================== */}
            <Footer />
        </main>
    );
}

export default Home;
