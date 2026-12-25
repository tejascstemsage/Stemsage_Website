import { apiFetch, getApiBase } from "./apiClient";

/* True when customers can pay on the website (the details are set in the admin panel). */
export const canPayHere = async () => Boolean((await apiFetch("/orders/payment/ready")).data?.ready);

/* The token comes from the order, or from the link in the order email. */
export const getPayment = async (token) => (await apiFetch("/orders/payment", { method: "POST", body: JSON.stringify({ token }) })).data;

/* Orders of the person who is logged in. */
export const getMyOrders = async (token) => (await apiFetch("/orders/mine", { headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` } })).data;

/* Without an account: gives the token that opens the order. */
export const findOrder = async (orderNumber, email) => (await apiFetch("/orders/find", { method: "POST", body: JSON.stringify({ orderNumber, email }) })).data.token;

/* Phone screenshots can be large; a smaller copy uploads fast on a slow network. */
async function smaller(file) {
    try {
        const image = await createImageBitmap(file);
        const scale = Math.min(1, 1800 / Math.max(image.width, image.height));
        const canvas = Object.assign(document.createElement("canvas"), { width: Math.round(image.width * scale), height: Math.round(image.height * scale) });
        const ink = canvas.getContext("2d");
        ink.fillStyle = "#fff"; // a see-through picture would turn black as a JPG
        ink.fillRect(0, 0, canvas.width, canvas.height);
        ink.drawImage(image, 0, 0, canvas.width, canvas.height);
        const blob = await new Promise((done) => canvas.toBlob(done, "image/jpeg", 0.85));
        return blob && blob.size < file.size ? blob : file;
    } catch {
        return file;
    }
}

export async function sendScreenshot(token, file, reference) {
    const body = new FormData();
    body.append("token", token);
    body.append("reference", reference);
    body.append("file", await smaller(file), "payment");
    const res = await fetch(`${getApiBase()}/orders/payment/proof`, { method: "POST", body });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(data.message || "Your screenshot could not be sent."), { status: res.status });
    return data.data;
}
