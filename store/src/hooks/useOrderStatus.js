import { useEffect, useState } from "react";
import { getOrderStatus } from "../services/paymentApi";

// Checks with the backend that a Stripe session was really paid.
// state: checking | paid | unpaid | invalid | error
export default function useOrderStatus(sessionId) {
    const [result, setResult] = useState({ state: sessionId ? "checking" : "invalid", order: null });

    useEffect(() => {
        if (!sessionId) { setResult({ state: "invalid", order: null }); return; }
        let cancelled = false;
        setResult({ state: "checking", order: null });

        getOrderStatus(sessionId)
            .then(order => { if (!cancelled) setResult({ state: order.paid ? "paid" : "unpaid", order }); })
            .catch(err => {
                if (cancelled) return;
                setResult({ state: err.status === 400 || err.status === 404 ? "invalid" : "error", order: null });
            });
        return () => { cancelled = true; };
    }, [sessionId]);

    return result;
}
