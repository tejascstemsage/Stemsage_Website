import Footer from "../components/common/Footer";
import SectionTitle from "../components/common/SectionTitle";
import NewsCard from "../components/news/NewsCard";
import { useNews } from "../hooks/useNews";

function News() {
    const { items, loading } = useNews();
    return (
        <main className="min-h-screen w-full bg-slate-50">
            <section className="px-5 py-16 sm:px-8 sm:py-24">
                <SectionTitle as="h1" before="News &" red="Highlights" text="Explore our latest breakthroughs, milestones, and moments shaping the future of learning." />
                <div className="mx-auto mt-10 grid max-w-7xl gap-x-8 gap-y-12 sm:mt-14 sm:grid-cols-2 lg:grid-cols-3">
                    {loading && Array.from({ length: 6 }, (_, i) => <div key={i} className="aspect-[2/1] rounded-2xl bg-slate-200" />)}
                    {items.map((n) => <NewsCard key={n.id} item={n} as="h2" />)}
                </div>
                {!loading && items.length === 0 && <p className="text-center text-lg text-slate-600">No news yet. Please check back soon.</p>}
            </section>
            <Footer />
        </main>
    );
}

export default News;
