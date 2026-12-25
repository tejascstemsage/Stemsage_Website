import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Minus, Plus } from "lucide-react";
import Footer from "../components/common/Footer";
import SectionTitle from "../components/common/SectionTitle";
import { useAuth } from "../context/AuthContext";
import { formatPrice } from "../data/catalog";
import { EMAIL, PHONE } from "../data/company";
import { apiFetch } from "../services/apiClient";
import { canPayHere } from "../services/orderService";
import { photo } from "../utils/photo";

const MAX = 20;
const FIELDS = [
    { key: "name", label: "Your name", type: "text", auto: "name", max: 100, wide: true },
    { key: "email", label: "Email address", type: "email", auto: "email", max: 150 },
    { key: "phone", label: "Phone number", type: "tel", auto: "tel", max: 16 },
    { key: "line1", label: "House, street and area", type: "text", auto: "address-line1", max: 200, wide: true },
    { key: "line2", label: "Landmark (optional)", type: "text", auto: "address-line2", max: 200, wide: true },
    { key: "city", label: "City or town", type: "text", auto: "address-level2", max: 100 },
    { key: "state", label: "State", type: "text", auto: "address-level1", max: 100 },
    { key: "pincode", label: "PIN code", type: "text", auto: "postal-code", max: 7, mode: "numeric" },
];
const digits = (v) => v.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");

function check(f) {
    const e = {};
    if (!f.name.trim()) e.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Enter a valid email address.";
    if (!/^[6-9]\d{9}$/.test(digits(f.phone))) e.phone = "Enter a 10-digit mobile number.";
    if (!f.line1.trim()) e.line1 = "Please enter your address.";
    if (!f.city.trim()) e.city = "Please enter your city or town.";
    if (!f.state.trim()) e.state = "Please enter your state.";
    if (!/^\d{6}$/.test(f.pincode.replace(/\s/g, ""))) e.pincode = "Enter a 6-digit PIN code.";
    return e;
}

/* Used while the product loads, and when it cannot be ordered. */
function Message({ title, text, children }) {
    return (
        <main className="bg-white">
            <section className="band-y bg-mist">
                <div className="band-x min-h-[40vh]">
                    <h1 className="text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
                    {text && <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-600">{text}</p>}
                    {children && <div className="mt-8 flex flex-wrap gap-3 sm:gap-4">{children}</div>}
                </div>
            </section>
            <Footer />
        </main>
    );
}

function Checkout() {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [payHere, setPayHere] = useState(false);
    const form = useRef(null);
    const done = useRef(null);
    const [product, setProduct] = useState(null);
    const [state, setState] = useState("loading"); // loading | ready | gone | offline | sending | placed
    const [values, setValues] = useState({ name: user?.name ?? "", email: user?.email ?? "", phone: user?.phone ?? "", line1: "", line2: "", city: "", state: "", pincode: "", notes: "" });
    const [quantity, setQuantity] = useState(1);
    const [errors, setErrors] = useState({});
    const [problem, setProblem] = useState("");
    const [orderNumber, setOrderNumber] = useState("");

    useEffect(() => {
        let live = true;
        apiFetch(`/products/${id}`)
            .then(({ data }) => { if (live) { setProduct(data); setState(data.price > 0 ? "ready" : "gone"); } })
            .catch((e) => { if (live) setState(e.status ? "gone" : "offline"); });
        return () => { live = false; };
    }, [id]);
    useEffect(() => { canPayHere().then(setPayHere).catch(() => {}); }, []);
    useEffect(() => { if (state === "placed") { window.scrollTo({ top: 0, behavior: "instant" }); done.current?.focus(); } }, [state]);

    if (state === "loading") return <Message title="Opening your order..." />;
    if (state === "offline") return <Message title="We could not open this page." text="Please check your internet connection and try again."><button type="button" onClick={() => window.location.reload()} className="btn btn-red">Try Again</button></Message>;
    if (state === "gone") return (
        <Message title="This product cannot be ordered online." text="It may have changed, or its price depends on what your school needs. Ask us and we will help you.">
            <Link to="/contact" state={product ? { product: product.title } : undefined} className="btn btn-red">Enquire Now</Link>
            <Link to="/store" className="btn btn-line">See All Products</Link>
        </Message>
    );

    const change = (e) => {
        const { name, value } = e.target;
        setValues((v) => ({ ...v, [name]: value }));
        if (errors[name]) setErrors((x) => ({ ...x, [name]: undefined }));
    };
    const submit = async (e) => {
        e.preventDefault();
        const found = check(values);
        setErrors(found);
        const first = FIELDS.find((f) => found[f.key]);
        if (first) { form.current.elements[first.key].focus(); return; }
        setState("sending");
        setProblem("");
        const v = Object.fromEntries(Object.entries(values).map(([k, x]) => [k, x.trim()]));
        try {
            const res = await apiFetch("/orders", {
                method: "POST",
                body: JSON.stringify({
                    productId: id,
                    quantity,
                    customer: { name: v.name, email: v.email, phone: digits(v.phone) },
                    shippingAddress: { line1: v.line1, line2: v.line2, city: v.city, state: v.state, pincode: v.pincode.replace(/\s/g, ""), country: "India" },
                    notes: v.notes,
                }),
            });
            if (res.data.payToken) { navigate(`/payment#token=${res.data.payToken}`, { replace: true }); return; }
            setOrderNumber(res.data.orderNumber);
            setState("placed");
        } catch (err) {
            // 400 and 429 explain themselves; anything else is on our side
            setProblem(err.status === 400 || err.status === 429 ? err.message : "Your order could not be placed.");
            setState("ready");
        }
    };

    if (state === "placed") {
        return (
            <main className="bg-white">
                <section className="band-y bg-mist">
                    <div className="band-x">
                        <div ref={done} tabIndex={-1} role="status" className="pop-in max-w-2xl rounded-2xl bg-white p-6 outline-none sm:p-10">
                            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">We have your order.</h1>
                            <p className="mt-4 text-lg leading-relaxed text-slate-600">Thank you, {values.name.trim()}. We will contact you to confirm it and to arrange the payment.</p>
                            <dl className="mt-7 border-t border-slate-300 text-base">
                                {[["Order number", orderNumber], ["Product", quantity > 1 ? `${product.title} × ${quantity}` : product.title], ["Total", formatPrice(product.price * quantity)]].map(([k, v]) => (
                                    <div key={k} className="flex justify-between gap-6 border-b border-slate-200 py-3"><dt className="text-slate-600">{k}</dt><dd className="text-right font-bold">{v}</dd></div>
                                ))}
                            </dl>
                            <p className="mt-6 leading-relaxed text-slate-600">Please keep the order number. For any question, call <a href={PHONE.href} className="whitespace-nowrap font-bold text-slate-900 underline underline-offset-4">{PHONE.label}</a>.</p>
                            <Link to="/store" className="btn btn-line mt-8">Back to Products</Link>
                        </div>
                    </div>
                </section>
                <Footer />
            </main>
        );
    }

    const picture = photo(product.images?.[0]?.url);
    const box = (key) => `mt-2 w-full rounded-lg border bg-white px-3.5 text-base text-slate-900 outline-none focus:border-navy-900 focus:ring-1 focus:ring-navy-900 ${errors[key] ? "border-red-600" : "border-slate-300"}`;
    const step = "flex h-11 w-11 cursor-pointer items-center justify-center text-slate-900 hover:text-red-600 disabled:cursor-default disabled:text-slate-300";

    return (
        <main className="bg-white">
            <section className="band-y bg-mist">
                <div className="band-x">
                    <SectionTitle as="h1" align="left" before="Your" red="Order" />
                    <div className="mt-8 grid items-start gap-6 lg:mt-10 lg:grid-cols-[1fr_1.35fr] lg:gap-8">
                        <div className="overflow-hidden rounded-2xl border-2 border-slate-300 bg-white lg:sticky lg:top-24">
                            {picture.src && <div className="relative aspect-[9/4] border-b-2 border-slate-300 bg-[#FDECEB]"><img src={picture.small} alt="" className={`absolute inset-0 h-full w-full ${picture.ready ? "object-cover" : "object-contain p-3"}`} /></div>}
                            <div className="p-5 sm:p-7">
                                <h2 className="text-2xl font-extrabold tracking-tight">{product.title}</h2>
                                <p className="mt-1 text-base text-slate-600">{formatPrice(product.price)} each</p>
                                <div className="mt-5 flex items-center justify-between border-t border-slate-300 pt-5">
                                    <span id="quantity" className="font-bold">Quantity</span>
                                    <div role="group" aria-labelledby="quantity" className="flex items-center rounded-lg border border-slate-300">
                                        <button type="button" aria-label="One less" disabled={quantity <= 1} onClick={() => setQuantity(quantity - 1)} className={step}><Minus size={18} /></button>
                                        <span aria-live="polite" className="w-8 text-center text-lg font-bold">{quantity}</span>
                                        <button type="button" aria-label="One more" disabled={quantity >= MAX} onClick={() => setQuantity(quantity + 1)} className={step}><Plus size={18} /></button>
                                    </div>
                                </div>
                                {quantity === MAX && <p className="mt-3 text-sm text-slate-600">Need more than {MAX}? <Link to="/contact" state={{ product: product.title }} className="font-bold text-slate-900 underline underline-offset-4">Ask us for a school order.</Link></p>}
                                <p className="mt-5 flex items-baseline justify-between border-t border-slate-300 pt-5"><span className="font-bold">Total <span className="font-normal text-slate-600">(including GST)</span></span><span className="text-2xl font-extrabold tracking-tight">{formatPrice(product.price * quantity)}</span></p>
                            </div>
                        </div>

                        <form ref={form} onSubmit={submit} noValidate className="rounded-2xl border-2 border-slate-300 bg-white p-5 sm:p-8">
                            <h2 className="text-2xl font-extrabold tracking-tight">Where should we send it?</h2>
                            <div className="mt-6 grid gap-5 sm:grid-cols-2">
                                {FIELDS.map((f) => (
                                    <div key={f.key} className={f.wide ? "sm:col-span-2" : ""}>
                                        <label htmlFor={f.key} className="block text-sm font-bold text-slate-900">{f.label}</label>
                                        <input id={f.key} name={f.key} type={f.type} autoComplete={f.auto} inputMode={f.mode} maxLength={f.max} value={values[f.key]} onChange={change} aria-invalid={Boolean(errors[f.key])} aria-describedby={errors[f.key] ? `${f.key}-error` : undefined} className={`h-12 ${box(f.key)}`} />
                                        {errors[f.key] && <p id={`${f.key}-error`} className="mt-1.5 text-sm font-medium text-red-600">{errors[f.key]}</p>}
                                    </div>
                                ))}
                                <div className="sm:col-span-2">
                                    <label htmlFor="notes" className="block text-sm font-bold text-slate-900">Anything we should know? (optional)</label>
                                    <textarea id="notes" name="notes" rows={3} maxLength={500} value={values.notes} onChange={change} className={`block py-3 leading-relaxed ${box("notes")}`} />
                                </div>
                            </div>
                            <p className="mt-6 leading-relaxed text-slate-600">{payHere ? "Next, you pay by UPI or bank transfer and send us the screenshot." : "You do not pay now. We will contact you to confirm the order and to arrange the payment."}</p>
                            {problem && <p role="alert" className="mt-4 text-sm font-medium leading-relaxed text-red-600">{problem} Please try again, call <a href={PHONE.href} className="whitespace-nowrap underline">{PHONE.label}</a> or write to {EMAIL.label}.</p>}
                            <p className="mt-6 text-[15px] leading-relaxed text-slate-600">After you pay, an order cannot be cancelled. When you place the order, you agree to our <Link to="/terms" target="_blank" className="font-bold text-slate-900 underline underline-offset-4 hover:text-red-600">Terms</Link> and <Link to="/refunds" target="_blank" className="font-bold text-slate-900 underline underline-offset-4 hover:text-red-600">Refund Policy</Link>.</p>
                            <button type="submit" disabled={state === "sending"} className="btn btn-red mt-4 w-full">{state === "sending" ? "Placing Order..." : payHere ? "Place Order and Pay" : "Place Order"}</button>
                        </form>
                    </div>
                </div>
            </section>
            <Footer />
        </main>
    );
}

export default Checkout;
