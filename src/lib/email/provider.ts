import { getEnv } from "@/lib/env";

export type EmailMessage = {
  to: string;
  subject: string;
  html: string;
  text: string;
};

export type EmailSendResult = {
  ok: boolean;
  provider: "resend" | "console";
  id?: string;
  error?: string;
};

/**
 * Sends email via Resend when EMAIL_PROVIDER_API_KEY is set.
 * Otherwise logs to the server console so local booking still works.
 */
export async function sendEmail(message: EmailMessage): Promise<EmailSendResult> {
  const env = getEnv();
  const from = env.EMAIL_FROM?.trim();
  const apiKey = env.EMAIL_PROVIDER_API_KEY?.trim();

  if (!apiKey) {
    console.info("[email:console]", {
      from: from || "noreply@localhost",
      to: message.to,
      subject: message.subject,
      text: message.text,
    });
    return { ok: true, provider: "console", id: `console-${Date.now()}` };
  }

  if (!from) {
    return {
      ok: false,
      provider: "resend",
      error: "EMAIL_FROM is required when EMAIL_PROVIDER_API_KEY is set.",
    };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [message.to],
        subject: message.subject,
        html: message.html,
        text: message.text,
      }),
    });

    const payload = (await response.json().catch(() => ({}))) as {
      id?: string;
      message?: string;
      error?: { message?: string };
    };

    if (!response.ok) {
      return {
        ok: false,
        provider: "resend",
        error:
          payload.error?.message ||
          payload.message ||
          `Resend request failed (${response.status})`,
      };
    }

    return {
      ok: true,
      provider: "resend",
      id: payload.id,
    };
  } catch (error) {
    return {
      ok: false,
      provider: "resend",
      error: error instanceof Error ? error.message : "Email send failed",
    };
  }
}
