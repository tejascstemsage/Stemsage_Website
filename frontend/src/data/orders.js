const STAGE = { new: "Waiting for payment", confirmed: "Confirmed", paid: "Confirmed", shipped: "On the way", delivered: "Delivered", cancelled: "Cancelled" };

/* Where an order is, in the customer's words. */
export const stageOf = (order) => {
    if (order.status !== "new") return STAGE[order.status];
    return order.paymentStatus === "review" ? "Checking your payment" : order.paymentStatus === "failed" ? "Please check your payment" : order.paymentStatus === "paid" ? "Confirmed" : STAGE.new;
};
export const productLine = (order) => (order.quantity > 1 ? `${order.product} × ${order.quantity}` : order.product);
