import SectionTitle from "./SectionTitle";

/* The same clean top for the inner pages: title on the left, text or links on the right. */
function PageTop({ before, red, after, text, children }) {
    return (
        <section className="bg-mist py-14 lg:py-[72px]">
            <div className="band-x grid items-end gap-x-16 gap-y-6 lg:grid-cols-[1fr_1.05fr]">
                <SectionTitle as="h1" align="left" before={before} red={red} after={after} />
                <div>
                    <p className="max-w-2xl text-pretty text-base leading-relaxed text-slate-600 sm:text-lg">{text}</p>
                    {children}
                </div>
            </div>
        </section>
    );
}

export default PageTop;
