"use client";

import { useState } from "react";
import { Button } from "@/components/ui";

export function ResendBookingEmailButton({
  bookingCode,
  initialStatus,
}: {
  bookingCode: string;
  initialStatus: string;
}) {
  const [status, setStatus] = useState(initialStatus);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const needsRetry = status === "failed" || status === "partial" || status === "pending";

  async function handleResend() {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch(
        `/api/appointments/${encodeURIComponent(bookingCode)}/resend-email`,
        { method: "POST" },
      );
      const payload = (await response.json()) as {
        emailStatus?: string;
        error?: string;
      };
      if (!response.ok) {
        throw new Error(payload.error ?? "Could not resend emails.");
      }
      if (payload.emailStatus) setStatus(payload.emailStatus);
      setMessage(
        payload.emailStatus === "sent"
          ? "Confirmation emails sent again."
          : payload.emailStatus === "partial"
            ? "One email sent; the other still failed. Try again or contact the shop."
            : "Email sending failed again. Your booking is still confirmed — contact the shop if needed.",
      );
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not resend emails.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <p className="text-sm text-[var(--color-ink-muted)]">
        Email status:{" "}
        <span className="font-medium capitalize text-[var(--color-ink)]">
          {status}
        </span>
        {status === "sent"
          ? " — confirmation was sent to you and the shop."
          : status === "partial"
            ? " — one of the confirmation emails still needs a retry."
            : status === "failed"
              ? " — email delivery failed, but your appointment is saved."
              : " — waiting to send."}
      </p>
      {needsRetry ? (
        <Button type="button" variant="secondary" disabled={busy} onClick={() => void handleResend()}>
          {busy ? "Sending…" : "Resend confirmation emails"}
        </Button>
      ) : null}
      {message ? (
        <p className="text-sm text-[var(--color-ink-muted)]">{message}</p>
      ) : null}
    </div>
  );
}
