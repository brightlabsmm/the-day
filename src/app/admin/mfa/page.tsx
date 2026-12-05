import { verifyMfa } from "@/lib/admin/actions/mfa";
import { ActionForm } from "@/components/admin/action-form";
import { Field, Input } from "@/components/admin/ui";

/** Second step of signing in, for admins who set up an authenticator app. */
export default function MfaPage() {
  return (
    <main className="grid min-h-svh place-items-center px-4">
      <div className="w-full max-w-sm">
        <p className="mb-6 text-center">
          <span className="block text-[2.6rem] leading-none" style={{ fontFamily: 'var(--font-script), "Great Vibes", cursive' }}>
            The Day
          </span>
          <span className="mt-1 block text-[0.7rem] font-medium tracking-[0.25em] text-[#8a7f75] uppercase">Admin</span>
        </p>
        <div className="space-y-4 rounded-2xl border border-[#e7dccb] bg-white p-6 shadow-[0_1px_2px_rgba(60,40,20,0.05)]">
          <h1 className="text-lg font-semibold">Enter your code</h1>
          <p className="text-sm text-[#6e645c]">Open your authenticator app and type the 6-digit code for The Day.</p>
          <ActionForm action={verifyMfa} submitLabel="Continue">
            <Field label="Code">
              <Input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} required autoFocus />
            </Field>
          </ActionForm>
        </div>
      </div>
    </main>
  );
}
