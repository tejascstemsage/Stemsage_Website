import DemoBand from "../components/common/DemoBand";
import Footer from "../components/common/Footer";
import PageTop from "../components/common/PageTop";
import ProductCard from "../components/common/ProductCard";
import { useCatalog } from "../hooks/useCatalog";

function Store() {
    const { items, extra } = useCatalog();
    return (
        <main className="overflow-x-hidden bg-white">
            <PageTop before="Our" red="Products" text="Kits a student can use at home, complete labs for schools, and programs that run through the year." />
            <section className="band-y bg-white">
                <div className="band-x grid gap-x-8 gap-y-14 lg:grid-cols-2">
                    {[...items, ...extra].map((p) => <ProductCard key={p.slug} product={p} />)}
                </div>
            </section>
            <div className="border-t border-slate-300"><DemoBand title="Want to see a product before you decide?" topic="Smart Educational Kits" /></div>
            <Footer />
        </main>
    );
}

export default Store;
