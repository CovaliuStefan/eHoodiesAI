import React from "react";

const BENEFITS = [
    { title: "Free delivery", text: "On orders over 300 lei", icon: "M3 7h11v9H3zM14 10h4l3 3v3h-7zM7 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z" },
    { title: "30 day returns", text: "Not right? Send it back", icon: "M4 12a8 8 0 108-8M4 4v5h5" },
    { title: "Secure payments", text: "Card payments handled by Stripe", icon: "M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM9 12l2 2 4-4" },
];

function BenefitsStrip() {
    return (
        <section className="container benefits" aria-label="Delivery, returns and payments">
            <ul>
                {BENEFITS.map(b => (
                    <li key={b.title}>
                        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={b.icon} /></svg>
                        <div><strong>{b.title}</strong><span>{b.text}</span></div>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export default BenefitsStrip;
