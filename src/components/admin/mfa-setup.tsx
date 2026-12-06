"use client";

import { useState, useTransition } from "react";
import { confirmEnrollment, startEnrollment, type Enrollment } from "@/lib/admin/actions/mfa";
import { ActionForm } from "./action-form";
import { buttonClass, Field, Input } from "./ui";

/** Set up an authenticator app: scan the QR code (or type the key), then confirm with the first code. */
export function MfaSetup() {
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [pending, start] = useTransition();

  if (!enrollment || "error" in enrollment) {
    return (
      <div className="space-y-3">
        {enrollment && "error" in enrollment && <p className="text-sm text-[#a3392f]">{enrollment.error}</p>}
        <button type="button" disabled={pending} onClick={() => start(async () => setEnrollment(await startEnrollment()))} className={buttonClass.primary}>
          {pending ? "Starting…" : "Set up an authenticator app"}
        </button>
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-[auto_1fr] sm:items-start">
      {/* eslint-disable-next-line @next/next/no-img-element -- a data: URL from Supabase */}
      <img src={enrollment.qr} alt="QR code to scan with your authenticator app" width={180} height={180} className="rounded-lg border border-[#e7dccb] bg-white p-2" />
      <div className="space-y-3 text-sm text-[#5c524b]">
        <p>1. Scan this code with your authenticator app (Google Authenticator, Microsoft Authenticator, 1Password…).</p>
        <p>
          Can’t scan? Enter this key instead: <code className="rounded bg-[#f3ebdf] px-1.5 py-0.5 text-xs break-all">{enrollment.secret}</code>
        </p>
        <p>2. Type the 6-digit code the app shows:</p>
        <ActionForm action={confirmEnrollment} submitLabel="Turn on">
          <input type="hidden" name="factorId" value={enrollment.factorId} />
          <Field label="Code">
            <Input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} required className="max-w-40" />
          </Field>
        </ActionForm>
      </div>
    </div>
  );
}
