"use client";

import { useState, useTransition } from "react";
import { X, Copy, CheckCircle2, Loader2, ArrowRight } from "lucide-react";
import { submitPaymentRequest } from "@/app/pricing/actions";

const JAZZCASH_NUMBER = process.env.NEXT_PUBLIC_JAZZCASH_NUMBER || "03243559378";

interface Props {
  planName: string;
  amount: number;
  durationLabel: string;
  onClose: () => void;
}

export function PaymentModal({ planName, amount, durationLabel, onClose }: Props) {
  const [step, setStep]           = useState<"instructions" | "form" | "done">("instructions");
  const [transactionId, setTransactionId] = useState("");
  const [note, setNote]           = useState("");
  const [copied, setCopied]       = useState(false);
  const [error, setError]         = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function copyNumber() {
    navigator.clipboard.writeText(JAZZCASH_NUMBER);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!transactionId.trim()) {
      setError("Please enter your transaction ID.");
      return;
    }
    setError(null);
    startTransition(async () => {
      const res = await submitPaymentRequest({ planName, amount, durationLabel, transactionId, note });
      if (res.error) {
        setError(res.error);
      } else {
        setStep("done");
      }
    });
  }

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-[70] flex items-start sm:items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" />

      {/* Modal */}
      <div
        className="relative z-10 w-full max-w-md rounded-2xl bg-white shadow-2xl my-4 sm:my-0"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-foreground">
              {step === "done" ? "Request Submitted!" : `Upgrade to ${planName}`}
            </h2>
            {step !== "done" && (
              <p className="text-xs text-muted-foreground mt-0.5">
                Rs {amount.toLocaleString()} · {durationLabel}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Step: Instructions */}
        {step === "instructions" && (
          <div className="px-5 py-5 space-y-4">
            <p className="text-sm text-muted-foreground">
              <span className="font-bold text-foreground">Rs {amount.toLocaleString()}</span> for <span className="font-bold text-foreground">{durationLabel}</span> via JazzCash
            </p>

            {/* JazzCash number */}
            <div className="flex items-center justify-between rounded-xl border-2 border-dashed border-blue-200 bg-blue-50 px-4 py-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-500 mb-1">JazzCash Number</p>
                <p className="text-2xl font-extrabold tracking-widest text-blue-900">{JAZZCASH_NUMBER}</p>
              </div>
              <button
                onClick={copyNumber}
                className="flex items-center gap-1.5 rounded-lg bg-blue-100 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-200 transition-colors"
              >
                {copied ? <CheckCircle2 className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>

            {/* Steps */}
            <ol className="space-y-2 text-sm text-slate-600">
              {[
                "Open JazzCash app or dial *786#",
                `Send Rs ${amount.toLocaleString()} for ${durationLabel} to ${JAZZCASH_NUMBER}`,
                "Save the transaction ID from the confirmation SMS",
                'Click "Payment Done" and enter your transaction ID',
              ].map((s, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary mt-0.5">
                    {i + 1}
                  </span>
                  {s}
                </li>
              ))}
            </ol>

            <button
              onClick={() => setStep("form")}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-white shadow-sm hover:bg-primary/90 transition-colors"
            >
              Payment Done <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Step: Form */}
        {step === "form" && (
          <form onSubmit={handleSubmit} className="px-5 py-5 space-y-4">
            <p className="text-sm text-muted-foreground">
              Enter the transaction ID from your JazzCash confirmation SMS.
            </p>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                Transaction ID <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. TXN1234567890"
                value={transactionId}
                onChange={e => setTransactionId(e.target.value)}
                required
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                Note <span className="text-muted-foreground font-normal">(optional)</span>
              </label>
              <textarea
                placeholder="Any additional info for the admin…"
                value={note}
                onChange={e => setNote(e.target.value)}
                rows={2}
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
              />
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>
            )}

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setStep("instructions")}
                className="flex-1 rounded-xl border py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-bold text-white hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit Request
              </button>
            </div>
          </form>
        )}

        {/* Step: Done */}
        {step === "done" && (
          <div className="px-5 py-8 text-center space-y-4">
            <div className="flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                <CheckCircle2 className="h-8 w-8 text-green-600" />
              </div>
            </div>
            <div>
              <h3 className="text-lg font-bold text-foreground">We got your request!</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Our team will verify your payment and activate your <strong>{planName}</strong> plan within 24 hours. You&apos;ll get full access as soon as it&apos;s approved.
              </p>
            </div>
            <button
              onClick={onClose}
              className="w-full rounded-xl bg-primary py-3 text-sm font-bold text-white hover:bg-primary/90 transition-colors"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
