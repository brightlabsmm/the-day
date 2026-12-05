/**
 * Which Supabase project a script is about to touch, and a guard for scripts that write.
 *
 * A local stack (127.0.0.1 / localhost) is always fine. Any hosted project (staging or production)
 * must be named on purpose, so a copied env file can never write to live customer data by accident:
 *
 *   $env:CONFIRM_TARGET = "cmcabjhmcgpxvdquipkm"; pnpm seed:showcase shwezawa
 */
export function projectRef(url: string): string {
  const host = new URL(url).hostname;
  return host === "127.0.0.1" || host === "localhost" ? "local" : host.split(".")[0];
}

/** Stops a writing script unless its target is local or CONFIRM_TARGET names it. */
export function assertWriteTarget(url: string | undefined): void {
  if (!url) throw new Error("NEXT_PUBLIC_SUPABASE_URL is not set");
  const ref = projectRef(url);
  if (ref === "local") return;
  if (process.env.CONFIRM_TARGET === ref) {
    console.log(`Target: ${url} (confirmed)`);
    return;
  }
  throw new Error(
    `This script writes to the hosted Supabase project "${ref}" (${url}).\n` +
      `If that is intended, run it again with CONFIRM_TARGET=${ref}. Take a backup first (pnpm backup:production).`,
  );
}
