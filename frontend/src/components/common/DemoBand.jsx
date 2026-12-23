import { Link } from "react-router-dom";

/* Closing line for the inner pages. */
function DemoBand({ title, topic }) {
    return (
        <section className="bg-white py-14 lg:py-16">
            <div className="band-x flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
                <h2 className="text-balance text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{title}</h2>
                <div className="flex flex-wrap gap-3 sm:gap-4">
                    <Link to="/#book-demo" state={topic ? { topic } : undefined} className="btn btn-red">Book a Demo</Link>
                    <Link to="/contact" className="btn btn-line">Contact Us</Link>
                </div>
            </div>
        </section>
    );
}

export default DemoBand;
