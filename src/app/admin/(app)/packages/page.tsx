import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin/auth";
import { savePlanLimit } from "@/lib/admin/actions/packages";
import { ActionForm } from "@/components/admin/action-form";
import { Badge, Card, Field, Input, Loading, PageTitle } from "@/components/admin/ui";

const DEFAULT_NAMES: Record<number, string> = { 1: "Essential", 2: "Signature", 3: "Premium" };

export default function PackagesPage() {
  return (
    <div className="space-y-6">
      <PageTitle
        title="Packages"
        description="Default visitor and image max limits for each package level. Individual invitations can still override these on their Details tab."
      />
      <Suspense fallback={<Loading />}>
        <PackageList />
      </Suspense>
    </div>
  );
}

async function PackageList() {
  const { supabase, role } = await requireAdmin();
  const [{ data: planRows }, { data: weddingRows }] = await Promise.all([
    supabase.from("plan_limits").select("level, name, visitor_limit, photo_limit").order("level"),
    supabase.from("weddings").select("plan_level").not("slug", "like", "showcase-%"),
  ]);

  const byLevel = new Map((planRows ?? []).map((p) => [p.level, p]));
  const counts = new Map<number, number>();
  for (const w of weddingRows ?? []) {
    counts.set(w.plan_level, (counts.get(w.plan_level) ?? 0) + 1);
  }
  const isOwner = role === "owner";

  return (
    <div className="grid gap-6">
      {!isOwner && (
        <p className="rounded-xl border border-[#e7dccb] bg-[#faf6f0] px-4 py-3 text-sm text-[#6e645c]">
          Only owners can change package defaults. You can view the current limits below.
        </p>
      )}
      {[1, 2, 3].map((level) => {
        const plan = byLevel.get(level);
        const count = counts.get(level) ?? 0;
        return (
          <Card
            key={level}
            title={`Level ${level}${plan?.name ? ` — ${plan.name}` : ""}`}
            description={`${count} ${count === 1 ? "invitation" : "invitations"} currently on this level.`}
          >
            <ActionForm action={savePlanLimit} submitLabel={isOwner ? "Save" : undefined}>
              <input type="hidden" name="level" value={level} />
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Package name" hint="Shown in admin dropdowns.">
                  <Input
                    name="name"
                    maxLength={60}
                    defaultValue={plan?.name ?? DEFAULT_NAMES[level] ?? ""}
                    placeholder={DEFAULT_NAMES[level]}
                    disabled={!isOwner}
                  />
                </Field>
                <Field label="Visitor limit (optional)" hint="Leave empty for no visitor limit.">
                  <Input
                    name="visitor_limit"
                    type="number"
                    min={1}
                    step={1}
                    defaultValue={plan?.visitor_limit ?? ""}
                    placeholder="Unlimited"
                    disabled={!isOwner}
                  />
                </Field>
                <Field label="Image max limit (optional)" hint="Max gallery photos. Leave empty for unlimited.">
                  <Input
                    name="photo_limit"
                    type="number"
                    min={1}
                    step={1}
                    defaultValue={plan ? (plan.photo_limit ?? "") : 8}
                    placeholder="Unlimited"
                    disabled={!isOwner}
                  />
                </Field>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge tone="gold">
                  {plan?.visitor_limit ? `${plan.visitor_limit.toLocaleString("en")} visitors` : "Unlimited visitors"}
                </Badge>
                <Badge>
                  {plan?.photo_limit ? `${plan.photo_limit.toLocaleString("en")} photos max` : "Unlimited photos"}
                </Badge>
              </div>
            </ActionForm>
          </Card>
        );
      })}
    </div>
  );
}
