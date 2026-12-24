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
import TestimonialsSection from "../components/home/TestimonialsSection";
import NewsHighlights from "../components/home/NewsHighlights";


function Home() {
    return (
        <main className="w-full overflow-x-hidden bg-[var(--bg-primary)]">
            {/* The page tells one story, and backgrounds alternate so each section stands apart.
                Spacing and width come from band-y / band-x in index.css. */}

            {/* What STEMSAGE does */}
            <HeroSection />
            <LearningEcosystem />     {/* white, closes with a navy strip */}
            <WhatWeProvide />         {/* grey */}
            <OurProducts />           {/* pink */}
            <StemTeachingJourney />   {/* grey */}

            {/* Why trust us */}
            <StemsageImpact />        {/* white */}
            <SessionMoments />        {/* grey */}
            <Associations />          {/* white */}
            <TestimonialsSection />   {/* grey, #testimonials */}

            {/* Next step */}
            <BookDemoWorkshop />      {/* navy, #book-demo */}
            <NewsHighlights />        {/* grey */}

            <Footer />
        </main>
    );
}

export default Home;
