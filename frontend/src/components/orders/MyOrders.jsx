import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatPrice } from "../../data/catalog";
import { productLine, stageOf } from "../../data/orders";
import { getMyOrders } from "../../services/orderService";

const CARD = "rounded-2xl border-2 border-slate-300 bg-white p-5 sm:p-8";
const day = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

/* Every order of the person who is logged in, newest first. find: how to look up one
   that was placed with another email address. */
function MyOrders({ token, email, find }) {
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
            <p className="mt-3 max-w-xl text-lg leading-relaxed text-slate-600">Orders placed with <span className="break-all font-bold text-slate-900">{email}</span> show here. Used a different email? {find}</p>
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

export default MyOrders;
