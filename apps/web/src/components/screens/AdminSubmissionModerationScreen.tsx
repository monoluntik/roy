"use client";

import { useEffect, useState } from "react";
import { useApp } from "../../lib/AppContext";
import { formatMoney } from "../../lib/format";
import type { SubmissionForModeration } from "../../types";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { Textarea } from "../ui/Textarea";

export function AdminSubmissionModerationScreen({
  onBack,
  openSubmissionId,
}: {
  onBack: () => void;
  openSubmissionId?: number;
}) {
  const { t, api } = useApp();
  const [submissions, setSubmissions] = useState<SubmissionForModeration[] | null>(null);
  const [selectedId, setSelectedId] = useState<number | undefined>(openSubmissionId);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const list = await api<SubmissionForModeration[]>("/api/admin/submissions");
    setSubmissions(list);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function moderate(action: "approve" | "reject" | "revision") {
    if (!selectedId) return;
    setSubmitting(true);
    setError(null);
    try {
      await api(`/api/admin/submissions/${selectedId}/moderate`, {
        method: "POST",
        body: JSON.stringify({ action, comment: comment || undefined }),
      });
      setSelectedId(undefined);
      setComment("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setSubmitting(false);
    }
  }

  const selected = submissions?.find((s) => s.id === selectedId);

  if (selectedId && selected) {
    return (
      <div className="p-4 pb-28">
        <button onClick={() => setSelectedId(undefined)} className="mb-4 text-sm text-[var(--ora-text-secondary)]">
          ‹ {t("onb_back")}
        </button>

        <Card>
          <p className="text-xs text-[var(--ora-text-secondary)]">
            {selected.user.displayName || (selected.user.username ? `@${selected.user.username}` : "")}
          </p>
          <h1 className="mt-1 text-xl font-bold">{selected.task.title}</h1>
          <p className="mt-2 text-sm font-bold text-[var(--ora-success)]">
            {formatMoney(selected.task.priceAmount, selected.task.currency)}
          </p>
          <a
            href={selected.submissionLink ?? "#"}
            target="_blank"
            rel="noreferrer"
            className="mt-3 block break-all text-sm text-[var(--ora-accent)] underline"
          >
            {selected.submissionLink}
          </a>
        </Card>

        {error && <p className="mt-2 text-sm text-[var(--ora-danger)]">{error}</p>}

        <div className="mt-4">
          <p className="mb-1.5 text-xs font-medium text-[var(--ora-text-secondary)]">{t("moderation_comment_label")}</p>
          <Textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder={t("moderation_comment_placeholder")} />
        </div>

        <div className="mt-3 flex flex-col gap-2">
          <Button onClick={() => moderate("approve")} disabled={submitting}>
            ✓ {t("moderation_approve")}
          </Button>
          <Button variant="secondary" onClick={() => moderate("revision")} disabled={submitting || !comment.trim()}>
            ↺ {t("moderation_revision")}
          </Button>
          <Button variant="danger" onClick={() => moderate("reject")} disabled={submitting || !comment.trim()}>
            ✕ {t("moderation_reject")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 pb-24">
      <button onClick={onBack} className="mb-4 text-sm text-[var(--ora-text-secondary)]">
        ‹ {t("onb_back")}
      </button>
      <h1 className="mb-4 text-2xl font-bold">{t("admin_submissions_title")}</h1>

      {submissions !== null && submissions.length === 0 && (
        <Card className="py-10 text-center text-sm text-[var(--ora-text-secondary)]">{t("admin_submissions_empty")}</Card>
      )}

      <div className="flex flex-col gap-3">
        {(submissions ?? []).map((s) => (
          <Card key={s.id} onClick={() => setSelectedId(s.id)} className="cursor-pointer">
            <p className="text-xs text-[var(--ora-text-secondary)]">
              {s.user.displayName || (s.user.username ? `@${s.user.username}` : "")}
            </p>
            <h3 className="font-semibold">{s.task.title}</h3>
            <p className="mt-1 text-sm font-bold text-[var(--ora-success)]">
              {formatMoney(s.task.priceAmount, s.task.currency)}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}
