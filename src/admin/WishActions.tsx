"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { clearFlag, deleteWish, moderateWish, setFeatured, type ActionResult } from "@/app/admin/actions";
import a from "./admin.module.css";

type Status = "pending" | "approved" | "rejected" | "hidden";

/** Moderation buttons for one wish. Delete needs a second click to confirm (no browser dialogs). */
export default function WishActions({ id, status, featured, flagged }: { id: string; status: Status; featured: boolean; flagged: boolean }) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);
  const [armed, setArmed] = useState(false);
  const router = useRouter();
  const run = (fn: () => Promise<ActionResult>) =>
    start(async () => {
      setArmed(false);
      try {
        const r = await fn();
        setResult(r);
        if (r.ok) router.refresh();
      } catch {
        setResult({ ok: false, message: "Your session may have expired. Please sign in again." });
      }
    });

  return (
    <>
      <div className={a.actions} aria-busy={pending}>
        {status !== "approved" && (
          <button type="button" className={a.btn} disabled={pending} onClick={() => run(() => moderateWish(id, status === "hidden" ? "unhide" : "approve"))} data-testid="wish-approve">
            {status === "hidden" ? "Unhide" : "Approve"}
          </button>
        )}
        {status === "pending" && (
          <button type="button" className={a.btnGhost} disabled={pending} onClick={() => run(() => moderateWish(id, "reject"))} data-testid="wish-reject">
            Reject
          </button>
        )}
        {status === "approved" && (
          <>
            <button type="button" className={a.btnGhost} disabled={pending} onClick={() => run(() => setFeatured(id, !featured))} data-testid="wish-feature">
              {featured ? "Unfeature" : "Feature ★"}
            </button>
            <button type="button" className={a.btnGhost} disabled={pending} onClick={() => run(() => moderateWish(id, "hide"))} data-testid="wish-hide">
              Hide
            </button>
          </>
        )}
        {status === "rejected" && (
          <button type="button" className={a.btnGhost} disabled={pending} onClick={() => run(() => moderateWish(id, "pending"))}>
            Back to pending
          </button>
        )}
        {flagged && (
          <button type="button" className={a.btnGhost} disabled={pending} onClick={() => run(() => clearFlag(id))}>
            Clear flag
          </button>
        )}
        <button
          type="button"
          className={a.btnDanger}
          data-armed={armed ? "true" : undefined}
          disabled={pending}
          onClick={() => (armed ? run(() => deleteWish(id)) : setArmed(true))}
          onBlur={() => setArmed(false)}
          data-testid="wish-delete"
        >
          {armed ? "Click again to delete" : "Delete"}
        </button>
      </div>
      {result && (
        <p className={`${a.note} ${result.ok ? a.ok : a.err}`} role="status">
          {result.message}
        </p>
      )}
    </>
  );
}
