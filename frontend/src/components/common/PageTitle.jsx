import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/* The browser tab title for each page. */
const HOME = "STEMSAGE — Where Curiosity Becomes Innovation";
const TITLES = {
    about: "About Us", services: "Services", blog: "Blog", courses: "Courses", store: "Products",
    checkout: "Checkout", payment: "Your Order", orders: "Your Orders", gallery: "Gallery", news: "News", contact: "Contact Us", login: "Log In", signup: "Sign Up",
    "verify-email": "Confirm Your Email", "forgot-password": "Forgot Password", "reset-password": "Set a New Password", profile: "Your Profile",
    shipping: "Shipping and Delivery", refunds: "Cancellation and Refunds", privacy: "Privacy Policy", terms: "Terms and Conditions",
};

function PageTitle() {
    const { pathname } = useLocation();
    useEffect(() => {
        const page = TITLES[pathname.split("/")[1]];
        document.title = page ? `${page} | STEMSAGE` : HOME;
    }, [pathname]);
    return null;
}

export default PageTitle;
