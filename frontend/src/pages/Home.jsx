import Footer from "../components/common/Footer";

// Redesigned Homepage Sections below Hero

import HeroSection from "../components/home/HeroSection";
import LearningEcosystem from "../components/home/LearningEcosystem";
import WhatWeProvide from "../components/home/WhatWeProvide";
import OurProducts from "../components/home/OurProducts";
import StemsageImpact from "../components/home/StemsageImpact";
import BookDemoWorkshop from "../components/home/BookDemoWorkshop";
import StemTeachingJourney from "../components/home/StemTeachingJourney";
import AssociationSocials from "../components/home/AssociationSocials";
import TestimonialsSection from "../components/home/TestimonialsSection";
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

            {/* =========================================================
                SECTION 4 — BOOK A DEMO WORKSHOP NOW
            ========================================================== */}
            <BookDemoWorkshop />

            {/* =========================================================
                SECTION 5 — STEM TEACHING JOURNEY
            ========================================================== */}
            <StemTeachingJourney />

            {/* =========================================================
                SECTION 6 — NEWS & HIGHLIGHTS
            ========================================================== */}
            <NewsHighlights />

            {/* =========================================================
                SECTION 7 — ASSOCIATION / SOCIALS
            ========================================================== */}
            <AssociationSocials />

            {/* =========================================================
                SECTION 7 — TESTIMONIAL
            ========================================================== */}
            <TestimonialsSection />

            {/* =========================================================
                FOOTER
            ========================================================== */}
            <Footer />
        </main>
    );
}

export default Home;
