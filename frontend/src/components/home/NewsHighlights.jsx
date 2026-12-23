import { Link } from "react-router-dom";
import SectionTitle from "../common/SectionTitle";
import NewsCard from "../news/NewsCard";
import { useNews } from "../../hooks/useNews";

/* The newest story leads; the next two sit beside it. */
function NewsHighlights() {
    const { items, loading } = useNews(3);
    if (!loading && items.length === 0) return null;
    const [lead, ...rest] = items;

    return (
        <section id="news-highlights" className="bg-slate-50 px-5 py-16 sm:px-8 sm:py-24">
            <div className="mx-auto max-w-7xl">
                <SectionTitle before="News &" red="Highlights" text="Explore our latest breakthroughs, milestones, and moments shaping the future of learning." />

                <div className="mt-10 grid gap-x-14 gap-y-10 sm:mt-14 lg:min-h-[470px] lg:grid-cols-[1.3fr_1fr]">
                    {loading ? (
                        <div className="aspect-[2/1] self-start rounded-2xl bg-slate-200" />
                    ) : (
                        <>
                            <NewsCard item={lead} size="lead" />
                            {rest.length > 0 && (
                                <div className="flex flex-col gap-10 lg:gap-0 lg:divide-y lg:divide-slate-300 lg:border-y lg:border-slate-300 lg:self-start">
                                    {rest.map((n) => <div key={n.id} className="lg:py-8"><NewsCard item={n} size="row" /></div>)}
                                </div>
                            )}
                        </>
                    )}
                </div>

                <Link to="/news" className="mt-10 inline-block border-b-2 border-red-600 pb-1 text-base font-bold text-slate-900 hover:text-red-600">See all news</Link>
            </div>
        </section>
    );
}

export default NewsHighlights;
