"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { submitRate, approveSubmission, rejectSubmission, toggleSourceAutoPublish, updateUserRole, submitPrizeBondWinners, approveWinnerSubmission, rejectWinnerSubmission, requireAdminUser, ADMIN_WRITE_ROLES } from "@/lib/data/admin";
import { savePost, deletePost, type PostInput } from "@/lib/data/posts";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function signOutAction() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function submitRateAction(domain: string, values: Record<string, string>, sourceId: string): Promise<{ error?: string }> {
  try {
    await submitRate(domain, values, sourceId);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Submit failed." };
  }
  revalidatePath(`/admin/${domain}`);
  return {};
}

export async function approveSubmissionAction(domain: string, submissionId: string): Promise<{ error?: string }> {
  try {
    await approveSubmission(domain, submissionId);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Approve failed." };
  }
  // Gold/silver publish path: the public pages read ONE shared
  // cached board (getCachedGoldRates / getCachedSilverRates), and
  // the board itself comes from the materialized view — which a
  // manual approve otherwise leaves stale until the next 3-minute
  // pg_cron refresh, while `revalidatePath` above is a no-op for
  // these dynamic pages. So refresh the view NOW, then invalidate
  // the board tag so the next render of EVERY page rebuilds from
  // the fresh view. The safe refresh wrapper logs failures instead
  // of throwing, and the try/catch keeps a refresh failure from
  // ever turning a successful approve into an error — worst case
  // the board still updates at the next cron tick + the cache's
  // own 180s revalidate.
  if (domain === "gold" || domain === "silver") {
    const view = domain === "gold" ? "current_gold_rates" : "current_silver_rates";
    const tag = domain === "gold" ? "gold-rates" : "silver-rates";
    try {
      const admin = createSupabaseAdminClient();
      await admin.rpc("refresh_current_rate_view_safe", { view_name: view, triggered_by: "admin-approve" } as never);
    } catch {
      // Fall through to the tag invalidation below; the cron +
      // cache safety nets still apply.
    }
    revalidateTag(tag);
  }
  revalidatePath(`/admin/${domain}`);
  revalidatePath(`/${domain}`);
  revalidatePath("/");
  return {};
}

export async function rejectSubmissionAction(domain: string, submissionId: string, notes: string): Promise<{ error?: string }> {
  try {
    await rejectSubmission(domain, submissionId, notes);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Reject failed." };
  }
  revalidatePath(`/admin/${domain}`);
  return {};
}

export async function submitPrizeBondWinnersAction(
  drawId: string,
  prizeTier: number,
  prizeAmount: string,
  bondNumbersText: string,
  sourceId: string
): Promise<{ error?: string }> {
  const bondNumbers = bondNumbersText
    .split(/[\n,]+/)
    .map((n) => n.trim())
    .filter(Boolean);
  if (!drawId) return { error: "Select a draw first." };
  if (bondNumbers.length === 0) return { error: "Enter at least one winning bond number." };
  try {
    await submitPrizeBondWinners(drawId, prizeTier, prizeAmount, bondNumbers, sourceId);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Winners submit failed." };
  }
  revalidatePath("/admin/prize-bonds");
  return {};
}

export async function approveWinnerSubmissionAction(submissionId: string): Promise<{ error?: string }> {
  try {
    await approveWinnerSubmission(submissionId);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Approve failed." };
  }
  revalidatePath("/admin/prize-bonds");
  revalidatePath("/prize-bonds");
  revalidatePath("/");
  return {};
}

export async function rejectWinnerSubmissionAction(submissionId: string, notes: string): Promise<{ error?: string }> {
  try {
    await rejectWinnerSubmission(submissionId, notes);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Reject failed." };
  }
  revalidatePath("/admin/prize-bonds");
  return {};
}

export async function toggleSourceAutoPublishAction(sourceId: string, allow: boolean) {
  await toggleSourceAutoPublish(sourceId, allow);
  revalidatePath("/admin/sources");
}

export async function updateUserRoleAction(userId: string, roleName: string) {
  await updateUserRole(userId, roleName);
  revalidatePath("/admin/users");
}

export async function savePostAction(input: PostInput): Promise<{ error?: string }> {
  try {
    // Server-side role check (audit Important #1): the rate/source/
    // user actions above are guarded inside lib/data/admin.ts;
    // posts write through lib/data/posts.ts, so verify here.
    await requireAdminUser(ADMIN_WRITE_ROLES);
    await savePost(input);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Save failed." };
  }
  revalidatePath("/admin/posts");
  revalidatePath("/news");
  revalidatePath("/blog");
  revalidatePath("/");
  return {};
}

export async function deletePostAction(id: string): Promise<{ error?: string }> {
  try {
    await requireAdminUser(ADMIN_WRITE_ROLES);
    await deletePost(id);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Delete failed." };
  }
  revalidatePath("/admin/posts");
  revalidatePath("/news");
  revalidatePath("/blog");
  revalidatePath("/");
  return {};
}
