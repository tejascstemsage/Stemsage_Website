import DemoBand from "../components/common/DemoBand";
import Footer from "../components/common/Footer";
import PageTop from "../components/common/PageTop";
import ProductCard from "../components/common/ProductCard";
import { useProducts } from "../hooks/useContent";

function Store() {
    const products = useProducts();
    return (
        <main className="overflow-x-hidden bg-white">
            <PageTop before="Our" red="Products" text="Kits for your students, complete labs for your campus, and a curriculum for the whole year." />
            <section className="band-y bg-white">
                <div className="band-x grid gap-6 lg:gap-8 lg:grid-cols-2">
                    {products.map((p, i) => <ProductCard key={p.slug} product={p} wide={i % 2 === 0 && i === products.length - 1} />)}
                </div>
            </section>
            <div className="border-t border-slate-300"><DemoBand title="Want to see a product before you decide?" topic="Smart Educational Kits" /></div>
            <Footer />
        </main>
    );
}

export default Store;
