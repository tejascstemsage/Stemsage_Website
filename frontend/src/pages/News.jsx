import Footer from "../components/common/Footer";
import SectionTitle from "../components/common/SectionTitle";
import NewsCard from "../components/news/NewsCard";
import { useNews } from "../hooks/useContent";

function News() {
    const items = useNews();
    return (
        <main className="min-h-screen w-full bg-slate-50">
            <section className="px-5 py-16 sm:px-8 sm:py-24">
                <SectionTitle as="h1" before="News &" red="Highlights" text="Explore our latest breakthroughs, milestones, and moments shaping the future of learning." />
                <div className="mx-auto mt-10 grid max-w-7xl gap-x-8 gap-y-12 sm:mt-14 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((n) => <NewsCard key={n.id} item={n} as="h2" />)}
                </div>
            </section>
            <Footer />
        </main>
    );
}

export default News;
