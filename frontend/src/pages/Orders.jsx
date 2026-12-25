import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthField from "../components/auth/AuthField";
import { isEmail } from "../components/auth/authText";
import Footer from "../components/common/Footer";
import PageTop from "../components/common/PageTop";
import { useAuth } from "../context/AuthContext";
import { formatPrice } from "../data/catalog";
import { PHONE } from "../data/company";
import { productLine, stageOf } from "../data/orders";
import { findOrder, getMyOrders } from "../services/orderService";

const TEXT_LINK = "font-bold text-slate-900 underline underline-offset-4 hover:text-red-600";
const CARD = "rounded-2xl border-2 border-slate-300 bg-white p-5 sm:p-8";
const day = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

function MyOrders({ token, email }) {
    const [orders, setOrders] = useState(null);
    const [problem, setProblem] = useState("");
    useEffect(() => {
        let live = true;
        getMyOrders(token).then((o) => { if (live) setOrders(o); }).catch((e) => { if (live) setProblem(e.status ? e.message : "Your orders could not be loaded. Please check your internet connection."); });
        return () => { live = false; };
    }, [token]);
    if (problem) return <p role="alert" className="text-lg text-red-600">{problem}</p>;
    if (!orders) return <p role="status" className="text-lg text-slate-600">Loading your orders...</p>;
    if (!orders.length) return (
        <div className={CARD}>
            <h2 className="text-2xl font-extrabold tracking-tight">No orders yet</h2>
            <p className="mt-3 max-w-xl text-lg leading-relaxed text-slate-600">Orders placed with <span className="break-all font-bold text-slate-900">{email}</span> show here. Used a different email? Find that order below.</p>
            <Link to="/store" className="btn btn-red mt-6">See Our Products</Link>
        </div>
    );
    return (
        <ul className="space-y-5">
            {orders.map((o) => (
                <li key={o.orderNumber} className={`${CARD} grid items-center gap-x-8 gap-y-5 md:grid-cols-[1.5fr_1fr_auto]`}>
                    <div className="min-w-0">
                        <h2 className="text-balance text-xl font-extrabold leading-snug tracking-tight sm:text-2xl">{productLine(o)}</h2>
                        <p className="mt-1.5 text-base text-slate-600">{o.orderNumber}, {day(o.createdAt)}</p>
                    </div>
                    <div>
                        <p className="text-lg font-extrabold">{formatPrice(o.total)}</p>
                        <p className={`mt-1 text-base font-bold ${o.paymentStatus === "failed" && o.status === "new" ? "text-red-600" : "text-slate-700"}`}>{stageOf(o)}</p>
                    </div>
                    <Link to={`/payment#token=${o.token}`} className={`btn btn-sm justify-self-start ${o.payNow ? "btn-red" : "btn-line"}`}>{o.payNow ? "Pay Now" : "See Order"}</Link>
                </li>
            ))}
        </ul>
    );
}

function FindOrder({ title }) {
    const navigate = useNavigate();
    const [values, setValues] = useState({ number: "", email: "" });
    const [errors, setErrors] = useState({});
    const [problem, setProblem] = useState("");
    const [busy, setBusy] = useState(false);
    const field = (key) => ({ id: `find-${key}`, value: values[key], error: errors[key], onChange: (e) => { setValues((v) => ({ ...v, [key]: e.target.value })); setErrors((x) => ({ ...x, [key]: undefined })); } });
    const submit = async (e) => {
        e.preventDefault();
        const found = {};
        if (!values.number.trim()) found.number = "Please enter your order number.";
        if (!isEmail(values.email)) found.email = "Enter the email address you ordered with.";
        setErrors(found);
        setProblem("");
        if (found.number || found.email) { document.getElementById(found.number ? "find-number" : "find-email").focus(); return; }
        setBusy(true);
        try {
            navigate(`/payment#token=${await findOrder(values.number.trim(), values.email.trim())}`);
        } catch (err) {
            setProblem(err.status ? err.message : "We could not look for your order. Please check your internet connection.");
            setBusy(false);
        }
    };
    return (
        <form onSubmit={submit} noValidate className={CARD}>
            <h2 className="text-2xl font-extrabold tracking-tight">{title}</h2>
            <div className="mt-6 space-y-5">
                <AuthField label="Order number" autoComplete="off" autoCapitalize="characters" maxLength={40} help="It starts with SS and is in your order email." {...field("number")} />
                <AuthField label="Email address" type="email" autoComplete="email" inputMode="email" maxLength={254} {...field("email")} />
            </div>
            {problem && <p role="alert" className="mt-5 text-base font-medium leading-relaxed text-red-600">{problem}</p>}
            <button type="submit" disabled={busy} className="btn btn-red mt-6 w-full">{busy ? "Looking..." : "Find My Order"}</button>
            <p className="mt-5 text-base text-slate-700">Lost the order number? Call <a href={PHONE.href} className={`whitespace-nowrap ${TEXT_LINK}`}>{PHONE.label}</a>.</p>
        </form>
    );
}

export default function Orders() {
    const { isAuthenticated, token, user } = useAuth();
    return (
        <main className="bg-white">
            <PageTop before="Your" red="Orders" text="See where your order is, pay for it, or send your payment screenshot." />
            <section className="band-y bg-white">
                <div className="band-x">
                    {isAuthenticated ? (
                        <>
                            <MyOrders key={token} token={token} email={user.email} />
                            <div className="mt-14 max-w-xl"><FindOrder title="Ordered with a different email?" /></div>
                        </>
                    ) : (
                        <div className="grid items-start gap-6 lg:grid-cols-2 lg:gap-8">
                            <FindOrder title="Find an Order" />
                            <div className={CARD}>
                                <h2 className="text-2xl font-extrabold tracking-tight">Have an Account?</h2>
                                <p className="mt-3 text-lg leading-relaxed text-slate-600">Log in to see all your orders in one place. Use the same email address you ordered with.</p>
                                <div className="mt-6 flex flex-wrap gap-3 sm:gap-4">
                                    <Link to="/login" state={{ from: "/orders" }} className="btn btn-red">Log In</Link>
                                    <Link to="/signup" state={{ from: "/orders" }} className="btn btn-line">Create an Account</Link>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </section>
            <Footer />
        </main>
    );
}
