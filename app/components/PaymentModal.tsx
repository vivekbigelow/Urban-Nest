"use client";
import { useEffect, useState } from "react";
export type PaymentOutcome = "success" | "failure";
type Props = { listingTitle: string; amount: number; onClose: () => void; onSubmit: (outcome: PaymentOutcome) => void };
type Errors = { cardNumber?: string; expiry?: string; cvc?: string };

const labelCss = "mt-3 block text-sm text-(--dark-section)";
const inputCss = (bad?: string) =>
    `mt-1 block w-full rounded-xl border bg-(--input-background) px-3 py-1.5 text-(--input-text) ${bad ? "border-red-700" : "border-(--card-border)"}`;
const errCss = "mt-1 block text-sm text-red-700";
const pill = (on: boolean) =>
    `rounded-full px-4 py-1 text-sm font-semibold ${on ? "bg-(--primary) text-(--accent)" : "border border-(--card-border) bg-white text-(--dark-text)"}`;

function validate(cardNumber: string, expiry: string, cvc: string): Errors {
    const e: Errors = {};
    if (!/^\d{16}$/.test(cardNumber.replace(/\s/g, ""))) e.cardNumber = "Enter exactly 16 digits.";

    const m = expiry.match(/^(\d{2})\/(\d{2})$/);
    const month = m ? Number(m[1]) : 0;
    const year = m ? 2000 + Number(m[2]) : 0;
    const now = new Date();
    const future = year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
    if (!m || month < 1 || month > 12 || !future) e.expiry = "Enter a valid future expiry (MM/YY).";

    if (!/^\d{3}$/.test(cvc)) e.cvc = "Enter a 3-digit CVC.";
    return e;
}

export default function PaymentModal({ listingTitle, amount, onClose, onSubmit }: Props) {
    // Stop the page behind from scrolling while the popup is open
    useEffect(() => {
        document.body.style.overflow = "hidden";
        return () => { document.body.style.overflow = ""; };
    }, []);

    // Card details live ONLY inside this popup. They are never sent or stored.
    const [cardholder, setCardholder] = useState("");
    const [cardNumber, setCardNumber] = useState("");
    const [expiry, setExpiry] = useState("");
    const [cvc, setCvc] = useState("");
    const [outcome, setOutcome] = useState<PaymentOutcome>("success");
    const [errors, setErrors] = useState<Errors>({});
    const hasErrors = Object.keys(errors).length > 0;

    function handleSubmit() {
        const found = validate(cardNumber, expiry, cvc);
        setErrors(found);
        if (Object.keys(found).length > 0) return; // stay open (LD-06-V)
        onSubmit(outcome); // ONLY the outcome leaves this popup
    }

    return (
        <div onClick={onClose} className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-2xl bg-white p-5">
                <h2 className="text-2xl font-bold text-(--dark-text)">Mock payment</h2>
                <div className="mt-3 rounded-xl bg-background p-3">
                    <p className="text-sm font-semibold text-(--dark-text)">Class project · Demo only · No real charges</p>
                    <p className="mt-1 text-xs text-[#66716E]">Use demo details only. Card details are never sent or stored.</p>
                </div>

                <p className="mt-3 text-sm text-[#66716E]">{listingTitle} · ${amount} USD / month</p>
                {hasErrors && <p className="mt-2 text-sm text-[#66716E]">After Submit: correct the highlighted formats to continue.</p>}

                <label className={labelCss}>
                    Demo cardholder
                    <input value={cardholder} onChange={(e) => setCardholder(e.target.value)} placeholder="Alex Morgan (demo)" className={inputCss()} />
                </label>

                <label className={labelCss}>
                    Demo card number
                    <input value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} placeholder="0000 0000 0000 0000" className={inputCss(errors.cardNumber)} />
                    {errors.cardNumber && <span className={errCss}>{errors.cardNumber}</span>}
                </label>

                <div className="grid grid-cols-2 gap-3">
                    <label className={labelCss}>
                        Expiry · MM/YY
                        <input value={expiry} onChange={(e) => setExpiry(e.target.value)} placeholder="12/28" className={inputCss(errors.expiry)} />
                        {errors.expiry && <span className={errCss}>{errors.expiry}</span>}
                    </label>
                    <label className={labelCss}>
                        CVC
                        <input value={cvc} onChange={(e) => setCvc(e.target.value)} placeholder="000" className={inputCss(errors.cvc)} />
                        {errors.cvc && <span className={errCss}>{errors.cvc}</span>}
                    </label>
                </div>

                <p className="mt-4 text-sm font-semibold text-(--dark-text)">Demo outcome (separate from format checks)</p>
                <div className="mt-2 flex gap-2">
                    <button type="button" onClick={() => setOutcome("success")} className={pill(outcome === "success")}>Success</button>
                    <button type="button" onClick={() => setOutcome("failure")} className={pill(outcome === "failure")}>Failure</button>
                </div>

                <div className="mt-4 flex justify-between">
                    <button type="button" onClick={onClose} className="rounded-full border border-(--card-border) bg-white px-5 py-2 text-sm font-semibold">CLOSE</button>
                    <button type="button" onClick={handleSubmit} className="rounded-full bg-(--accent) px-5 py-2 text-sm font-semibold text-(--dark-text)">SUBMIT</button>
                </div>
            </div>
        </div>
    );
}