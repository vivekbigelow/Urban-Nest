"use client";
import { useEffect, useState } from "react";
export type ProposalInput = { amount: number; moveInDate: string; moveOutDate: string };
type Props = { listingTitle: string; onClose: () => void; onSubmit: (p: ProposalInput) => void };
type Errors = { amount?: string; moveInDate?: string; moveOutDate?: string };

const labelCss = "mt-4 block text-sm text-(--dark-section)";
const inputCss = (bad?: string) =>
    `mt-1 block w-full rounded-xl border bg-(--input-background) px-3 py-2 text-(--input-text) ${bad ? "border-red-700" : "border-(--card-border)"}`;
const errCss = "mt-1 block text-sm text-red-700";

function validate(amount: string, moveIn: string, moveOut: string): Errors {
    const e: Errors = {};
    if (!/^\d+(\.\d{1,2})?$/.test(amount) || Number(amount) <= 0) e.amount = "Enter a positive amount (up to 2 decimals).";
    if (!moveIn) e.moveInDate = "Move-in date is required.";
    if (!moveOut) e.moveOutDate = "Move-out date is required.";
    else if (moveIn && moveOut <= moveIn) e.moveOutDate = "Move-out must be after move-in.";
    return e;
}

export default function ProposalModal({ listingTitle, onClose, onSubmit }: Props) {
    // Stop the page behind from scrolling while the popup is open
    useEffect(() => {
        document.body.style.overflow = "hidden";
        return () => { document.body.style.overflow = ""; };
    }, []);
    const [amount, setAmount] = useState("");
    const [moveIn, setMoveIn] = useState("");
    const [moveOut, setMoveOut] = useState("");
    const [errors, setErrors] = useState<Errors>({});

    function handleSubmit() {
        const found = validate(amount, moveIn, moveOut);
        setErrors(found);
        if (Object.keys(found).length > 0) return; // stay open, show errors
        onSubmit({ amount: Number(amount), moveInDate: moveIn, moveOutDate: moveOut });
    }

    return (
        <div onClick={onClose} className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-2xl bg-white p-6">
                <h4 className="text-2xl font-bold text-(--dark-text)">Submit a Proposal</h4>
                <p className="mt-2 text-sm text-[#66716E]">{listingTitle}</p>

                <label className={labelCss}>
                    Proposal amount · USD / month
                    <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className={inputCss(errors.amount)} />
                    {errors.amount && <span className={errCss}>{errors.amount}</span>}
                </label>
                <label className={labelCss}>
                    Move-in date
                    <input type="date" value={moveIn} onChange={(e) => setMoveIn(e.target.value)} className={inputCss(errors.moveInDate)} />
                    {errors.moveInDate && <span className={errCss}>{errors.moveInDate}</span>}
                </label>
                <label className={labelCss}>
                    Move-out date
                    <input type="date" value={moveOut} onChange={(e) => setMoveOut(e.target.value)} className={inputCss(errors.moveOutDate)} />
                    {errors.moveOutDate && <span className={errCss}>{errors.moveOutDate}</span>}
                </label>

                <div className="mt-6 flex justify-between">
                    <button type="button" onClick={onClose} className="rounded-full border border-(--card-border) bg-white px-5 py-2 text-sm font-semibold">CLOSE</button>
                    <button type="button" onClick={handleSubmit} className="rounded-full bg-(--accent) px-5 py-2 text-sm font-semibold text-(--dark-text)">SUBMIT</button>
                </div>
            </div>
        </div>
    );
}