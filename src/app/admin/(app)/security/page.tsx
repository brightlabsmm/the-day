import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin/auth";
import { removeMfa } from "@/lib/admin/actions/mfa";
import { ActionForm } from "@/components/admin/action-form";
import { MfaSetup } from "@/components/admin/mfa-setup";
import { Card, Loading } from "@/components/admin/ui";

export default function SecurityPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Security />
    </Suspense>
  );
}

async function Security() {
  const { supabase, user, role } = await requireAdmin();
  const { data: factors } = await supabase.auth.mfa.listFactors();
  const factor = factors?.totp[0];
  const { data: recent } = await supabase.from("audit_log").select("at, actor, table_name, action, row_id").order("at", { ascending: false }).limit(30);

  return (
    <div className="grid gap-6">
      <Card
        title="Two-step sign-in"
        description="After your password, sign-in also asks for a 6-digit code from an app on your phone, so a leaked password alone cannot open the admin."
      >
        {factor ? (
          <ActionForm action={removeMfa} submitLabel="Turn off" confirm="Turn off two-step sign-in for your account?">
            <input type="hidden" name="factorId" value={factor.id} />
            <p className="text-sm text-[#2f2925]">
              <strong>On</strong> for {user.email}. Every sign-in asks for a code.
            </p>
          </ActionForm>
        ) : (
          <MfaSetup />
        )}
      </Card>

      <Card title="Recent changes" description={`The last 30 changes by admins and guests. Your role: ${role}.`}>
        {recent?.length ? (
          <ul className="divide-y divide-[#efe6d8] text-sm">
            {recent.map((r, i) => (
              <li key={i} className="flex flex-wrap gap-x-3 py-2 text-[#5c524b]">
                <span className="tabular-nums text-[#8a7f75]">{new Date(r.at).toLocaleString("en-GB", { timeZone: "Asia/Yangon", dateStyle: "medium", timeStyle: "short" })}</span>
                <span className="font-medium text-[#2f2925]">
                  {r.action} {r.table_name.replace(/_/g, " ")}
                </span>
                <span>{r.actor ? (r.actor === user.id ? "by you" : "by another admin") : "by a guest or script"}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-[#8a7f75]">No changes recorded yet.</p>
        )}
      </Card>
    </div>
  );
}
