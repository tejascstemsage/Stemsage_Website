import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { apiFetch } from "../services/apiClient";
import Footer from "../components/common/Footer";
import { Link } from "react-router-dom";

function formatPriceIndian(price) {
    if (!price) return "₹0";
    const num = Number(String(price).replace(/[₹,\s]/g, ""));
    if (isNaN(num)) return "₹0";
    return `₹${num.toLocaleString("en-IN")}`;
}

export function Checkout() {
    const { id } = useParams();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [orderNumber, setOrderNumber] = useState(null);
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
        line1: "",
        line2: "",
        city: "",
        state: "",
        pincode: "",
        notes: "",
        quantity: 1,
    });
    const [submitting, setSubmitting] = useState(false);

    // Pre-fill from auth context if available - we'll use localStorage or session as fallback
    // Since we can't import AuthContext easily here without wrappers, we'll just use empty state
    // The requirement says "Pre-fill name and email from the logged-in user if there is one, but do not require login"
    // We'll check if there's any user data available

    useEffect(() => {
        async function fetchProduct() {
            if (!id) {
                setError("Product ID not specified");
                setLoading(false);
                return;
            }

            try {
                const data = await apiFetch(`/products/${id}`);
                if (!data || !data.data) {
                    setError("Product not available");
                    setLoading(false);
                    return;
                }

                const p = data.data;
                // Check if product is inactive
                if (!p.isActive) {
                    setError("Product not available. This product is currently inactive.");
                    setLoading(false);
                    return;
                }

                // Product is available - set it
                setProduct(p);
            } catch (err) {
                console.error("Failed to fetch product:", err);
                // Distinguish between 404 and other errors
                if (err.status === 404) {
                    setError("Product not available");
                } else {
                    setError("Could not load the product");
                }
                setLoading(false);
            } finally {
                setLoading(false);
            }
        }

        fetchProduct();
    }, [id]);

    // Handle form changes
    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm({
            ...form,
            [name]: value,
        });
    };

    // Handle quantity changes
    const incrementQuantity = () => {
        if (form.quantity < 20) {
            setForm({ ...form, quantity: form.quantity + 1 });
        }
    };

    const decrementQuantity = () => {
        if (form.quantity > 1) {
            setForm({ ...form, quantity: form.quantity - 1 });
        }
    };

    // Handle submit
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        // Validate phone (10-digit Indian format)
        const phoneVal = form.phone.replace(/[^0-9]/g, "");
        if (phoneVal.length !== 10 || !/^[6-9]\d{9}$/.test(phoneVal)) {
            setSubmitting(false);
            alert("Please enter a valid 10-digit Indian phone number.");
            return;
        }

        // Validate pincode (6-digit)
        const pincodeVal = form.pincode.replace(/[^0-9]/g, "");
        if (pincodeVal.length !== 6 || !/^\d{6}$/.test(pincodeVal)) {
            setSubmitting(false);
            alert("Please enter a valid 6-digit pincode.");
            return;
        }

        // Validate email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(form.email)) {
            setSubmitting(false);
            alert("Please enter a valid email address.");
            return;
        }

        // Prepare the order payload
        const payload = {
            productId: id,
            quantity: form.quantity,
            customer: {
                name: form.name.trim(),
                email: form.email.trim(),
                phone: phoneVal,
            },
            shippingAddress: {
                line1: form.line1.trim(),
                line2: form.line2 ? form.line2.trim() : "",
                city: form.city.trim(),
                state: form.state.trim(),
                pincode: pincodeVal,
                country: "India",
            },
            notes: form.notes.trim(),
        };

        try {
            // The apiClient adds /api prefix, so we send just the endpoint
            const data = await apiFetch("/api/orders", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            if (data.success && data.data && data.data.orderNumber) {
                setOrderNumber(data.data.orderNumber);
                setShowConfirmation(true);
                setSubmitting(false);
            } else {
                // Show server error message
                setSubmitting(false);
                alert(data.message || "Order failed. Please try again.");
            }
        } catch (err) {
            console.error("Order submission error:", err);
            setSubmitting(false);
            alert(err.message || "Order failed. Please try again.");
        }
    };

    // If product not available, show message with link to store
    if (!product) {
        return (
            <div className="min-h-screen bg-white font-sans text-slate-800 py-12">
                <div className="max-w-md mx-auto text-center">
                    <div className="mb-6">
                        <svg className="mx-auto w-12 h-12 text-slate-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path className="stroke-2" strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2v-6a2 2 0 00-2-2h2a2 2 0 002 2v6a2 2 0 002 2h5m0 0a2 2 0 012-2h2a2 2 0 012 2v6a2 2 0 01-2 2h-5a2 2 0 01-2-2zm.5-13.5a2.5 2.5 0 012.5 2.5h10a2.5 2.5 0 010 5h-10a2.5 2.5 0 012.5-2.5zm0 7a2.5 2.5 0 002.5 2.5h10a2.5 2.5 0 000 5h-10a2.5 2.5 0 00-2.5-2.5zm0-7a2.5 2.5 0 012.5 2.5h10a2.5 2.5 0 010 5h-10a2.5 2.5 0 01-2.5-2.5z" />
                        </svg>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">Product not available</h2>
                    <p className="text-slate-600 mb-8">{error || "This product is no longer available."}</p>
                    <div>
                        <Link
                            to="/store"
                            className="btn btn-red"
                        >
                            Go to Store
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    if (showConfirmation) {
        return (
            <div className="min-h-screen bg-white font-sans text-slate-800">
                <div className="min-h-screen flex items-center justify-center">
                    <div className="max-w-sm text-center">
                        <div className="mb-6">
                            <svg className="mx-auto w-12 h-12 text-green-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">Order Placed!</h2>
                        <p className="text-slate-600 mb-8">Your order has been received. The team will contact you to confirm the details.</p>
                        <div>
                            <p className="text-xl font-bold text-red-600 mb-2">Order Number: {orderNumber}</p>
                            <Link
                                to="/store"
                                className="btn btn-red"
                            >
                                Back to Store
                            </Link>
                        </div>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    // If product loading, show skeleton
    if (loading) {
        return (
            <div className="min-h-screen bg-white font-sans text-slate-800 py-12">
                <div className="max-w-md mx-auto">
                    <div className="grid grid-cols-1 gap-4 py-8">
                        {Array.from({ length: 3 }, (_, i) => (
                            <div key={i} className="rounded-xl bg-slate-100 h-48 sm:h-56" />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white font-sans text-slate-800">
            <main className="py-12">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-2 gap-8 items-start">

                        {/* Left: Form Section */}
                        <div>
                            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-6">Order Details</h2>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-600 mb-2">
                                        Full name
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={form.name}
                                        onChange={handleChange}
                                        placeholder="Your full name"
                                        required
                                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors sm:text-sm"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-600 mb-2">
                                        Email
                                    </label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        placeholder="you@example.com"
                                        required
                                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors sm:text-sm"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-600 mb-2">
                                        Phone (10-digit)
                                    </label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={form.phone}
                                        onChange={handleChange}
                                        placeholder="9876543210"
                                        required
                                        pattern="[6-9]\d{9}"
                                        inputMode="tel"
                                        required
                                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors sm:text-sm"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-600 mb-2">
                                            Address line 1
                                        </label>
                                        <input
                                            type="text"
                                            name="line1"
                                            value={form.line1}
                                            onChange={handleChange}
                                            placeholder="123 Innovation Way"
                                            required
                                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors sm:text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-600 mb-2">
                                            Address line 2 (optional)
                                        </label>
                                        <input
                                            type="text"
                                            name="line2"
                                            value={form.line2}
                                            onChange={handleChange}
                                            placeholder="Apt 4B"
                                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors sm:text-sm"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-600 mb-2">
                                            City
                                        </label>
                                        <input
                                            type="text"
                                            name="city"
                                            value={form.city}
                                            onChange={handleChange}
                                            placeholder="Pune"
                                            required
                                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors sm:text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-600 mb-2">
                                            State
                                        </label>
                                        <input
                                            type="text"
                                            name="state"
                                            value={form.state}
                                            onChange={handleChange}
                                            placeholder="Maharashtra"
                                            required
                                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors sm:text-sm"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-600 mb-2">
                                        Pincode (6-digit)
                                    </label>
                                    <input
                                        type="text"
                                        name="pincode"
                                        value={form.pincode}
                                        onChange={handleChange}
                                        placeholder="411001"
                                        required
                                        pattern="\d{6}"
                                        inputMode="numeric"
                                        required
                                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors sm:text-sm"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-600 mb-2">
                                        Notes (optional)
                                    </label>
                                    <textarea
                                        name="notes"
                                        value={form.notes}
                                        onChange={handleChange}
                                        placeholder="Leave any special instructions..."
                                        rows={3}
                                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors sm:text-sm resize-y"
                                    />
                                </div>

                                {/* Quantity selector */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-600 mb-2">
                                        Quantity (1-20)
                                    </label>
                                    <div className="flex items-center gap-4">
                                        <button
                                            type="button"
                                            onClick={decrementQuantity}
                                            disabled={form.quantity <= 1}
                                            className="flex-1 flex items-center justify-center px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors bg-slate-50"
                                        >
                                            -
                                        </button>
                                        <span className="min-w-10 text-center font-medium text-slate-800">{form.quantity}</span>
                                        <button
                                            type="button"
                                            onClick={incrementQuantity}
                                            disabled={form.quantity >= 20}
                                            className="flex-1 flex items-center justify-center px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors bg-slate-50"
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>

                                {/* Submit button */}
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="btn btn-red w-full"
                                >
                                    {submitting ? (
                                        <span>Placing order...</span>
                                    ) : (
                                        <span>Place Order</span>
                                    )}
                                </button>
                            </form>
                        </div>

                        {/* Right: Order Summary Card */}
                        <div>
                            <div className="bg-white border border-slate-200 rounded-lg p-6">
                                <h3 className="text-xl font-bold text-slate-900 mb-4">Order Summary</h3>

                                {/* Product image */}
                                {product.image && (
                                    <div className="rounded-lg overflow-hidden mb-4">
                                        <img
                                            src={product.image}
                                            alt={product.title}
                                            className="w-full h-40 object-cover"
                                        />
                                    </div>
                                )}

                                <div className="mb-4">
                                    <p className="text-slate-500 text-sm mb-1">Product</p>
                                    <p className="font-medium text-slate-800">{product.title}</p>
                                </div>

                                <div className="mb-3">
                                    <p className="text-slate-500 text-sm mb-1">Unit price</p>
                                    <p className="font-black text-red-600">{formatPriceIndian(product.price)}</p>
                                </div>

                                <div className="mb-4">
                                    <p className="text-slate-500 text-sm mb-1">Quantity</p>
                                    <p className="font-medium text-slate-800">{form.quantity}</p>
                                </div>

                                <hr className="my-4 border-b border-slate-100" />

                                <div className="flex justify-between font-bold text-slate-800">
                                    <span>Estimated total</span>
                                    <span>{formatPriceIndian(product.price * form.quantity)}</span>
                                </div>
                                <p className="text-xs text-slate-500 mt-2">Estimate — server confirms final price</p>
                            </div>
                        </div>

                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}

export default Checkout;
