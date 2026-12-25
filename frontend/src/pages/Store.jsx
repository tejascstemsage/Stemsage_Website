import DemoBand from "../components/common/DemoBand";
import Footer from "../components/common/Footer";
import PageTop from "../components/common/PageTop";
import ProductCard from "../components/common/ProductCard";
import { useProducts } from "../hooks/useContent";

function Store() {
    const products = useProducts();
    return (
        <main className="overflow-x-hidden bg-white">
            <PageTop before="Our" red="Products" text="Kits a student can use at home, complete labs for schools, and programs that run through the year." />
            <section className="band-y bg-white">
                <div className="band-x grid gap-6 lg:gap-8 lg:grid-cols-2">
                    {products.map((p) => <ProductCard key={p.slug} product={p} />)}
                </div>
            </section>
            <div className="border-t border-slate-300"><DemoBand title="Want to see a product before you decide?" topic="Smart Educational Kits" /></div>
            <Footer />
        </main>
    );
}

export default Store;
