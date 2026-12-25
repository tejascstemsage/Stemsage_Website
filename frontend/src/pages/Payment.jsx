import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import Footer from "../components/common/Footer";
import SectionTitle from "../components/common/SectionTitle";
import { formatPrice } from "../data/catalog";
import { EMAIL, PHONE } from "../data/company";
import { productLine, stageOf } from "../data/orders";
import { getPayment, sendScreenshot } from "../services/orderService";

const CARD = "rounded-2xl border-2 border-slate-300 bg-white p-5 sm:p-8";
const HELP = <>call <a href={PHONE.href} className="whitespace-nowrap font-bold text-slate-900 underline underline-offset-4">{PHONE.label}</a> or write to {EMAIL.label}</>;

/* The amount and order number are inside the code, so the customer cannot mistype them. */
const upiLink = (upi, order) => `upi://pay?${new URLSearchParams({ pa: upi.id, pn: upi.name, am: order.total.toFixed(2), cu: "INR", tn: order.orderNumber }).toString().replace(/\+/g, "%20").replace("%40", "@")}`;

function Copy({ label, value, shown }) {
    const [copied, setCopied] = useState(false);
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch { /* the text can still be selected */ }
    };
    return (
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 py-3">
            <div className="min-w-0"><dt className="text-sm text-slate-600">{label}</dt><dd className="break-words text-lg font-bold leading-snug">{shown ?? value}</dd></div>
            <button type="button" onClick={copy} aria-label={`Copy ${label}`} className="tap shrink-0 cursor-pointer text-[15px] font-bold underline underline-offset-4 hover:text-red-600">{copied ? "Copied" : "Copy"}</button>
        </div>
    );
}

function HowToPay({ order }) {
    const { upi, bank } = order.methods;
    return (
        <section className={CARD}>
            <h2 className="text-2xl font-extrabold tracking-tight">Pay {formatPrice(order.total)}</h2>
            {upi && (
                <div className="mt-5 sm:grid sm:grid-cols-[auto_1fr] sm:items-center sm:gap-8">
                    <div className="mx-auto w-max rounded-xl border-2 border-slate-300 bg-white p-3 sm:mx-0">
                        {upi.qrImage ? <img src={upi.qrImage} alt="QR code to pay STEMSAGE" className="h-52 w-52 object-contain" /> : <QRCodeSVG value={upiLink(upi, order)} size={208} level="M" title="QR code to pay STEMSAGE" />}
                    </div>
                    <div className="mt-5 sm:mt-0">
                        <p className="text-base leading-relaxed text-slate-700">Scan with any UPI app: Google Pay, PhonePe, Paytm or BHIM. {upi.qrImage ? `Enter ${formatPrice(order.total)} as the amount.` : "The amount is filled in for you."}</p>
                        {upi.name && <p className="mt-3 text-base text-slate-700">Check that the name is <span className="font-bold text-slate-900">{upi.name}</span>.</p>}
                        {upi.id && <a href={upiLink(upi, order)} className="btn btn-line mt-5 w-full lg:hidden!">Open My UPI App</a>}
                    </div>
                    {upi.id && <dl className="mt-3 sm:col-span-2"><Copy label="UPI ID" value={upi.id} /></dl>}
                </div>
            )}
            {bank && (
                <div className={upi ? "mt-8" : "mt-4"}>
                    <h3 className="text-xl font-extrabold tracking-tight">{upi ? "Or pay by bank transfer" : "Bank transfer"}</h3>
                    <dl className="mt-2">
                        <Copy label="Account name" value={bank.accountName} />
                        <Copy label="Account number" value={bank.accountNumber} shown={bank.accountNumber.replace(/(\d{4})(?=\d)/g, "$1 ")} />
                        <Copy label="IFSC" value={bank.ifsc} />
                        <div className="py-3"><dt className="text-sm text-slate-600">Bank</dt><dd className="text-lg font-bold leading-snug">{bank.bankName}</dd></div>
                    </dl>
                    <p className="mt-1 text-base leading-relaxed text-slate-700">Write your order number, <span className="whitespace-nowrap font-bold text-slate-900">{order.orderNumber}</span>, in the remarks.</p>
                </div>
            )}
        </section>
    );
}

function SendProof({ token, onSent }) {
    const [file, setFile] = useState(null); // { file, url }
    const [reference, setReference] = useState("");
    const [problem, setProblem] = useState("");
    const [busy, setBusy] = useState(false);
    const picker = useRef(null);
    useEffect(() => () => { if (file) URL.revokeObjectURL(file.url); }, [file]);

    const choose = (e) => {
        const f = e.target.files[0];
        e.target.value = "";
        if (!f) return;
        if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { setProblem("Please choose a screenshot (JPG, PNG or WebP)."); return; }
        setProblem("");
        setFile({ file: f, url: URL.createObjectURL(f) });
    };
    const submit = async (e) => {
        e.preventDefault();
        if (!file) { setProblem("Please choose your payment screenshot first."); picker.current.focus(); return; }
        setBusy(true);
        setProblem("");
        try {
            onSent(await sendScreenshot(token, file.file, reference.trim()));
        } catch (err) {
            setProblem(err.status ? err.message : "Your screenshot could not be sent. Check your internet connection and try again.");
            setBusy(false);
        }
    };
    return (
        <form onSubmit={submit} noValidate className={CARD}>
            <h2 className="text-2xl font-extrabold tracking-tight">Then Send the Screenshot</h2>
            <p className="mt-3 text-base leading-relaxed text-slate-700">Take a screenshot of the finished payment, with the amount and the transaction ID in it.</p>
            <label className={`mt-6 flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-5 py-7 text-center focus-within:border-navy-900 hover:border-navy-900 ${problem && !file ? "border-red-600" : "border-slate-300"}`}>
                {file && <img src={file.url} alt="Your screenshot" className="max-h-64 max-w-full rounded-lg border border-slate-300" />}
                <span className="text-lg font-bold underline underline-offset-4">{file ? "Choose a different one" : "Choose screenshot"}</span>
                <input ref={picker} type="file" accept="image/jpeg,image/png,image/webp" onChange={choose} disabled={busy} className="sr-only" />
            </label>
            <label htmlFor="reference" className="mt-6 block text-sm font-bold">Transaction ID or UTR (optional)</label>
            <input id="reference" value={reference} onChange={(e) => setReference(e.target.value)} maxLength={60} autoComplete="off" className="mt-2 h-12 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-base outline-none focus:border-navy-900 focus:ring-1 focus:ring-navy-900" />
            <p className="mt-2 text-sm text-slate-600">It helps us find your payment faster.</p>
            {problem && <p role="alert" className="mt-5 text-base font-medium leading-relaxed text-red-600">{problem}</p>}
            <button type="submit" disabled={busy} className="btn btn-red mt-6 w-full">{busy ? "Sending..." : "Send Screenshot"}</button>
        </form>
    );
}

const Shell = ({ before, red, text, children }) => (
    <main className="bg-white">
        <section className="band-y bg-mist">
            <div className="band-x min-h-[45vh]">
                <SectionTitle as="h1" align="left" before={before} red={red} text={text} />
                {children}
            </div>
        </section>
        <Footer />
    </main>
);

function OrderFacts({ order }) {
    const rows = [
        ["Order number", order.orderNumber],
        ["Product", productLine(order)],
        ["Total", formatPrice(order.total)],
        ["Order", stageOf(order)],
        ["Courier", order.courier],
        ["Tracking number", order.trackingNumber],
    ].filter(([, v]) => v);
    return <dl className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-4">{rows.map(([k, v]) => <div key={k} className="border-t border-slate-300 py-3.5"><dt className="text-sm text-slate-600">{k}</dt><dd className="mt-0.5 break-words text-lg font-bold leading-snug">{v}</dd></div>)}</dl>;
}

/* Opened right after an order, and later from the link in the order email. */
function PaymentPage({ token }) {
    const [order, setOrder] = useState(null);
    const [state, setState] = useState("loading"); // loading | ready | missing | offline
    const [again, setAgain] = useState(false);
    useEffect(() => {
        let live = true;
        getPayment(token)
            .then((o) => { if (live) { setOrder(o); setState("ready"); } })
            .catch((e) => { if (live) setState(e.status === 404 ? "missing" : "offline"); });
        return () => { live = false; };
    }, [token]);
    useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, []); // the header leaves pages with a # where they are
    const sent = (o) => { setOrder(o); setAgain(false); window.scrollTo({ top: 0, behavior: "smooth" }); };

    if (state === "loading") return <Shell before="Your" red="Order" text="Opening your order..." />;
    if (state === "offline") return <Shell before="Your" red="Order" text="We could not open your order. Please check your internet connection and try again."><button type="button" onClick={() => window.location.reload()} className="btn btn-red mt-8">Try Again</button></Shell>;
    if (state === "missing") return <Shell before="This Link" red="Does Not Work" text="You can find your order with its number and your email address."><Link to="/orders" className="btn btn-red mt-8">Find My Order</Link><p className="mt-6 text-lg leading-relaxed text-slate-700">Still not working? Please {HELP}.</p></Shell>;

    const paid = order.paymentStatus === "paid";
    const review = order.paymentStatus === "review" && !again;
    const failed = order.paymentStatus === "failed";
    const cancelled = order.status === "cancelled";
    const title = cancelled ? ["Your Order Is", "Cancelled"] : paid ? ["Thank You.", order.status === "delivered" ? "It Is Delivered" : order.status === "shipped" ? "It Is on the Way" : "Your Order Is Confirmed"] : review ? ["We Are Checking", "Your Payment"] : failed ? ["Please Check", "Your Payment"] : ["Pay for", "Your Order"];
    const text = cancelled || paid ? undefined : review ? "Thank you. We have your screenshot. We will email you when your order is confirmed." : failed ? undefined : "Your order is placed. We confirm it when your payment reaches us. After you pay, it cannot be cancelled, so please check it first.";
    const pay = !cancelled && !paid && !review && order.methods;

    return (
        <Shell before={title[0]} red={title[1]} text={text}>
            {failed && !cancelled && (
                <div role="status" className="mt-6 max-w-3xl rounded-2xl border-2 border-red-600 bg-white p-5 text-lg leading-relaxed sm:p-6">
                    <p className="font-bold">We could not confirm your last payment.</p>
                    {order.reason && <p className="mt-1.5 whitespace-pre-line break-words text-slate-700">{order.reason}</p>}
                    <p className="mt-1.5 text-slate-700">If the money has left your account, do not pay again. Send a clear screenshot, or {HELP}.</p>
                </div>
            )}
            <div className="mt-8"><OrderFacts order={order} /></div>
            {pay && order.canSend && (
                <div className="mt-7 grid items-start gap-6 lg:grid-cols-2 lg:gap-8">
                    <HowToPay order={order} />
                    <SendProof token={token} onSent={sent} />
                </div>
            )}
            {!cancelled && !paid && !review && !order.canSend && <p className="mt-7 text-lg text-slate-700">To finish this order, please {HELP}.</p>}
            {!cancelled && !paid && !review && order.canSend && !order.methods && <p className="mt-7 text-lg text-slate-700">We will contact you to arrange the payment. For any question, {HELP}.</p>}
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4 text-base text-slate-700">
                {review && order.canSend && <button type="button" onClick={() => setAgain(true)} className="btn btn-line">Send a Different Screenshot</button>}
                <p>Questions? Please {HELP}.</p>
            </div>
            {pay && <p className="mt-3 text-base text-slate-700">Want to pay later? Use the link in your order email, or open <Link to="/orders" className="font-bold text-slate-900 underline underline-offset-4">Your Orders</Link>.</p>}
        </Shell>
    );
}

/* The token sits after "#", so it is not sent to servers or saved in their logs. */
export default function Payment() {
    const token = /^#token=([a-f0-9]{48})$/.exec(useLocation().hash)?.[1];
    if (!token) return <Shell before="This Link" red="Is Not Complete" text="You can find your order with its number and your email address."><Link to="/orders" className="btn btn-red mt-8">Find My Order</Link></Shell>;
    return <PaymentPage key={token} token={token} />;
}
