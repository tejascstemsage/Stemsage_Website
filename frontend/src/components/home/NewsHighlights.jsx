import { Link } from "react-router-dom";
import SectionTitle from "../common/SectionTitle";
import NewsCard from "../news/NewsCard";
import { useNews } from "../../hooks/useContent";

/* The newest story leads; the next two sit beside it. */
function NewsHighlights() {
    const [lead, ...rest] = useNews(3);
    if (!lead) return null;

    return (
        <section id="news-highlights" className="band-y bg-mist">
            <div className="band-x">
                <SectionTitle before="News &" red="Highlights" text="Explore our latest breakthroughs, milestones, and moments shaping the future of learning." />

                <div className="band-gap grid gap-x-14 gap-y-10 lg:grid-cols-[1.3fr_1fr]">
                    <NewsCard item={lead} size="lead" />
                    <div className="flex flex-col justify-between">
                    <div className="flex flex-col gap-10 lg:gap-0 lg:divide-y lg:divide-slate-300 lg:border-y lg:border-slate-300">
                        {rest.map((n) => <div key={n.id} className="lg:py-8"><NewsCard item={n} size="row" /></div>)}
                    </div>
                    <Link to="/news" className="mt-10 self-start tap border-b-2 border-red-600 pb-1 text-base font-bold text-slate-900 hover:text-red-600">See all news</Link>
                    </div>
                </div>

            </div>
        </section>
    );
}

export default NewsHighlights;
