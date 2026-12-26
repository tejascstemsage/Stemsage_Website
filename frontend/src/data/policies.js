/* The policy pages. These are promises to customers: change a rule here only together
   with the team, change UPDATED too, and keep the checkout and emails saying the same.
   A block is a paragraph, or { list: [...] }. */
export const UPDATED = "26 December 2026";

export const COMPANY = {
    name: "STEMSAGE Techworld LLP",
    office: "At Post Ajande Khurde, Taluka Shirpur, District Dhule, Maharashtra 425405",
    llpin: "ACG-9397",
    gstin: "27AFHFS3543N1ZG",
};
export const COMPLAINTS = { name: "Mandar Patil", role: "Grievance Officer and COO" };

export const POLICIES = [
    {
        path: "/shipping",
        label: "Shipping",
        before: "Shipping and", red: "Delivery",
        text: "When your kit comes, and what delivery costs.",
        sections: [
            { title: "Where we deliver", blocks: ["We deliver kits ordered on this website to addresses in India."] },
            { title: "When your kit comes", blocks: ["Your kit reaches you within 10 to 15 working days after we confirm your payment. Sundays and public holidays are not counted.", "We email you when we confirm your payment, and again when your kit is on the way. You can also see it in Your Orders.", "If we cannot deliver in this time, we tell you. You can then wait, or ask for all your money back."] },
            { title: "What delivery costs", blocks: ["Delivery on your first order is free.", "On later orders there may be a delivery charge. If there is one, you see it at checkout before you place the order. We never ask for more money for delivery after that."] },
            { title: "Your address", blocks: ["Please check your address, PIN code and phone number before you order. If something is wrong, call us before the kit is sent and we will correct it.", "If a kit comes back to us because nobody could receive it, we contact you to agree on the next step."] },
            { title: "Labs and school orders", blocks: ["Labs and large school orders have their own delivery dates and costs. We agree on them with you in writing before you pay."] },
        ],
    },
    {
        path: "/refunds",
        label: "Cancellation and Refunds",
        before: "Cancellation and", red: "Refunds",
        text: "When an order can be cancelled, and what we do if something is wrong with your kit.",
        sections: [
            { title: "Cancel an order", blocks: ["Before you pay, you can cancel at any time. Just do not pay, or tell us.", "After you pay, an order cannot be cancelled. So please check the kit, the quantity and your address first.", "If you have a real problem after paying, call us or write to us with your order number. We look at every request and tell you our decision, but we do not promise to cancel."] },
            { title: "Damaged, wrong or missing parts", blocks: ["Tell us within 7 days after your kit arrives if:", { list: ["the kit or a part is damaged or does not work", "you got the wrong kit, or it is not what this website says", "a part is missing"] }, "Send us your order number and a few clear photos or a short video. Please keep the kit, all its parts and the box."] },
            { title: "We check the kit first", blocks: ["Our team checks what you sent us. If we cannot decide from the photos or video, we ask you to send the kit back so we can check it.", "If the kit is faulty, wrong or incomplete, we send you the right part or kit, or give your money back. You then pay nothing for the return or the new delivery.", "If our check finds nothing wrong with the kit, we tell you why, and there is no replacement or refund."] },
            { title: "If you change your mind", blocks: ["We do not take back a kit that is complete and works. If you are not sure which kit is right for you, please ask us before you order."] },
            { title: "How you get your money", blocks: ["We send a refund within 7 working days after our check is finished and we agree to it, to the bank account or UPI ID you paid from. Your bank may need a few more days to show it."] },
            { title: "Curriculums, workshops and labs", blocks: ["These are not sold through the checkout on this website. We give you the rules for cancelling and refunds in writing before you pay."] },
        ],
    },
    {
        path: "/privacy",
        label: "Privacy Policy",
        before: "Privacy", red: "Policy",
        text: "What we know about you, why we need it, and how you can have it removed.",
        sections: [
            { title: "What we collect", blocks: ["Only what you give us:", { list: ["When you write to us or book a demo: your name, email, phone number, school and message.", "When you order: your name, email, phone number, delivery address, and what you ordered.", "When you pay: your payment screenshot, and the transaction ID if you add it. We do not ask for your card number, UPI PIN or bank password, so please never send them to us.", "When you create an account: your name, email and password. A phone number, gender and photo are optional. If you use Google to log in, Google gives us your name, email and photo.", "When you write for our blog: your post and your name."] }] },
            { title: "Why we need it", blocks: ["We use it to answer you, send your order, check your payment, run your account and keep the records the law asks for. We do not sell it, and we do not use it for advertising."] },
            { title: "Who else sees it", blocks: ["Our own team, and the services that help us work:", { list: ["couriers, who get your name, address and phone number", "the companies that run our website, database, pictures and emails: Vercel, Render, MongoDB, Cloudinary and Resend", "Google, which gives us the letters (fonts) on this website, and the Google login if you use it"] }, "Some of these companies keep data on computers outside India. We may also give information to the authorities when the law says we must."] },
            { title: "What stays on your device", blocks: ["This website has no advertising or tracking cookies. Your browser keeps a few things so the website works: that you are logged in, a blog post you have not finished, and a copy of our own pages so they open faster. You can clear them in your browser."] },
            { title: "How long we keep it", blocks: ["We keep order and payment records for as long as Indian tax and company law asks. We keep other information only as long as we need it to help you, or until you ask us to delete it."] },
            { title: "How we protect it", blocks: ["The website uses a secure connection. Passwords are stored in a form nobody can read, not even us. Only our admins can open payment screenshots. No system is perfectly safe, so if something goes wrong with your information, we will tell you."] },
            { title: "Children", blocks: ["If you are under 18, please ask a parent or teacher to create the account, place the order or write to us for you.", "We show photos and videos from our classes only with permission. If you or your child is in one and you want it removed, write to us and we will take it down."] },
            { title: "Your choices", blocks: ["You can ask us what we know about you, correct it, or ask us to delete it. Write to us from the email address you used here. If the law makes us keep something, such as an invoice, we tell you."] },
        ],
    },
    {
        path: "/terms",
        label: "Terms and Conditions",
        before: "Terms and", red: "Conditions",
        text: "The rules for using this website and ordering from us.",
        sections: [
            { title: "Who we are", blocks: ["This website, stemsage.cc, belongs to STEMSAGE Techworld LLP. When you use it or order from it, you agree to these terms."] },
            { title: "Products and prices", blocks: ["We try to show every product and price correctly. Small changes in colour or parts are possible, as long as the kit does the same things.", "Prices are in Indian rupees and include GST. The total at checkout is what you pay, and we do not add tax to it later. If a price is clearly a mistake, we tell you before we send anything, and you can ask for all your money back."] },
            { title: "Orders and payment", blocks: ["When you place an order, you ask to buy. We accept it when we confirm your payment by email.", "Pay only with the details shown on your own order page on stemsage.cc, and check that the name is ours. We never ask for your UPI PIN, card PIN or a one-time password. If someone does, please call us.", "After you pay, you cannot cancel the order. Our Cancellation and Refunds page explains what you can do if you have a problem.", "We may refuse or cancel an order if a kit is not available or the payment did not reach us. If you have paid, you get all your money back."] },
            { title: "Using the kits safely", blocks: ["Our kits are for learning. They can have small parts, batteries, motors and tools, so children should build with an adult nearby. Please keep small parts away from very young children, and follow the instructions in the kit."] },
            { title: "Your account", blocks: ["Please give correct details and keep your password to yourself. Tell us if you think someone else is using your account. We may close an account that is used to cheat or harm others."] },
            { title: "Blog posts you write", blocks: ["Your post stays yours. By sending it, you allow us to show it on our website and social media with your name, and to correct small mistakes. Send only your own work, and do not show children's names or faces without their parents' permission. We choose which posts we publish, and we can take one down."] },
            { title: "Our content", blocks: ["The words, photos, videos, designs and learning material on this website are ours or used with permission. You can share a link to them. Please ask us before you copy or sell them."] },
            { title: "If something goes wrong", blocks: ["We work to keep the website correct and open, but it can have mistakes or be closed for some time. Nothing on this page takes away the rights you have as a customer under Indian law."] },
            { title: "Which law applies", blocks: ["Indian law applies to these terms. The courts in Dhule district, Maharashtra, decide any dispute. You can still complain to the consumer commission where you live."] },
            { title: "Changes", blocks: ["We may change these terms. The date on this page shows the last change. For an order, the terms on the day you ordered apply."] },
        ],
    },
];
