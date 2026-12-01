"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Copy, KeyRound, MessageSquareWarning, Trash2, X } from "lucide-react";
import { API_URL, ApiError, api } from "@/lib/api";
import { useAdmin } from "../AdminProvider";
import { docToHtml } from "../RichTextEditor";
import { Badge, ConfirmDialog, Spinner, formatDateTime } from "../ui";

type Status = "PENDING" | "PUBLISHED" | "CHANGES_REQUESTED" | "REJECTED";
type Submission = {
  id: string; title: string; slug: string; excerpt: string | null; content: unknown; featuredImage: string | null; metaTitle: string | null;
  metaDescription: string | null; focusKeyword: string | null; status: Status; note: string | null; blogId: string | null; createdAt: string; decidedAt: string | null;
};
type Queue = { posts: Submission[]; settings: { autoPublish: boolean }; hasToken: boolean; tokenCreatedAt: string | null };

const STATUS: Record<Status, { label: string; tone: "warn" | "ok" | "info" | "danger"; rank: number }> = {
  PENDING: { label: "Waiting for you", tone: "warn", rank: 0 },
  CHANGES_REQUESTED: { label: "Changes asked", tone: "info", rank: 1 },
  PUBLISHED: { label: "Live", tone: "ok", rank: 2 },
  REJECTED: { label: "Rejected", tone: "danger", rank: 3 },
};
const errorText = (e: unknown) => (e instanceof ApiError ? e.message : "Unable to reach the server. Please try again.");

/** Posts sent by your SEO agent wait here. Nothing reaches the website or Google until you approve it. */
export default function SeoApprovals() {
  const { toast, refreshCounts } = useAdmin();
  const [queue, setQueue] = useState<Queue | null>(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState("");
  const [token, setToken] = useState("");
  const [confirmAuto, setConfirmAuto] = useState(false);
  const [deleting, setDeleting] = useState<Submission | null>(null);

  const load = useCallback(async () => {
    try {
      setQueue((await api<Queue>("/seo/admin/queue")).data);
    } catch (e) {
      setError(errorText(e));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const decide = async (post: Submission, action: "approve" | "changes" | "reject" | "offline") => {
    const note = (notes[post.id] ?? "").trim();
    if (action === "changes" && !note) return toast("Please say what needs changing first.", true);
    setBusy(post.id + action);
    try {
      await api(`/seo/admin/queue/${post.id}/${action}`, { method: "POST", body: JSON.stringify({ note }) });
      toast(
        action === "approve" ? "Published. The post is live on the website." : action === "changes" ? "Sent back with your notes." : action === "reject" ? "Rejected. It stays hidden." : "Taken offline.",
      );
      setNotes((n) => ({ ...n, [post.id]: "" }));
      refreshCounts(["blogs"]);
      await load();
    } catch (e) {
      toast(errorText(e), true);
    } finally {
      setBusy("");
    }
  };

  const setAuto = async (on: boolean) => {
    try {
      await api("/seo/admin/settings", { method: "PUT", body: JSON.stringify({ autoPublish: on }) });
      toast(on ? "Auto-publish is on." : "Auto-publish is off. New posts wait for your approval.");
      await load();
    } catch (e) {
      toast(errorText(e), true);
    }
  };

  const makeToken = async () => {
    if (queue?.hasToken && !window.confirm("Create a new token? The one your agent uses now will stop working.")) return;
    try {
      const { data } = await api<{ token: string }>("/seo/admin/token", { method: "POST" });
      setToken(data.token);
      await load();
    } catch (e) {
      toast(errorText(e), true);
    }
  };

  const remove = async () => {
    if (!deleting) return;
    setBusy("delete");
    try {
      await api(`/seo/admin/queue/${deleting.id}`, { method: "DELETE" });
      toast("Removed from the queue");
      setDeleting(null);
      await load();
    } catch (e) {
      toast(errorText(e), true);
      setDeleting(null);
    } finally {
      setBusy("");
    }
  };

  if (error) return <div className="adm-alert" role="alert">{error}</div>;
  if (!queue) return <div style={{ padding: 40, textAlign: "center" }}><Spinner /></div>;

  const posts = [...queue.posts].sort((a, b) => STATUS[a.status].rank - STATUS[b.status].rank || b.createdAt.localeCompare(a.createdAt));
  const waiting = posts.filter((p) => p.status === "PENDING").length;
  const endpoint = `${API_URL}/seo/agent/submit`;

  return (
    <>
      <div className="adm-head">
        <div style={{ flex: 1, minWidth: 220 }}>
          <h2>SEO approvals</h2>
          <p>Review the posts your SEO agent writes before they go live.</p>
        </div>
        <label className="adm-toggle">
          <button type="button" role="switch" aria-checked={queue.settings.autoPublish} aria-label="Auto-publish" className="adm-switch" onClick={() => (queue.settings.autoPublish ? void setAuto(false) : setConfirmAuto(true))} />
          Auto-publish
        </label>
      </div>

      <div className={waiting ? "adm-note" : "adm-note"} style={waiting ? { background: "var(--warn-soft)", borderColor: "var(--warn-line)", color: "var(--warn)" } : undefined}>
        {waiting
          ? <><b>{waiting}</b> {waiting === 1 ? "post is" : "posts are"} waiting for your approval. Nothing here is visible to Google until you approve it.</>
          : queue.settings.autoPublish
            ? "Auto-publish is on: posts from the agent go live straight away."
            : "Nothing waiting. When the SEO agent writes a post it appears here for approval before it can go live."}
      </div>

      <details className="adm-card adm-card-pad" style={{ marginTop: 16 }}>
        <summary style={{ cursor: "pointer", fontWeight: 650 }}>
          <KeyRound style={{ width: 15, height: 15, verticalAlign: -2, marginRight: 6 }} />
          Connect your SEO agent {queue.hasToken ? <Badge tone="ok">Token created</Badge> : <Badge>No token yet</Badge>}
        </summary>
        <div style={{ marginTop: 14, display: "grid", gap: 12 }}>
          <p style={{ margin: 0, color: "var(--muted)" }}>
            Give your agent a token. It sends posts to the address below and they appear in this list. The token is shown once and only a scrambled copy is kept
            here{queue.tokenCreatedAt ? ` (created ${formatDateTime(queue.tokenCreatedAt)})` : ""}.
          </p>
          <div><button type="button" className="adm-btn" onClick={makeToken}>{queue.hasToken ? "Create a new token" : "Create a token"}</button></div>
          {token && (
            <div className="adm-note" style={{ wordBreak: "break-all" }}>
              <b>Copy this token now. It will not be shown again.</b>
              <div style={{ display: "flex", gap: 8, marginTop: 8, alignItems: "center" }}>
                <code style={{ flex: 1 }}>{token}</code>
                <button type="button" className="adm-btn sm" onClick={() => navigator.clipboard.writeText(token).then(() => toast("Token copied"))}><Copy /> Copy</button>
              </div>
            </div>
          )}
          <pre style={{ margin: 0, padding: 12, background: "var(--panel-3)", borderRadius: 8, overflowX: "auto", fontSize: 12.5 }}>{`POST ${endpoint}
Authorization: Bearer <your token>
Content-Type: application/json

{
  "title": "How much does it cost to build a house in Kathmandu?",
  "slug": "cost-to-build-a-house-in-kathmandu",
  "excerpt": "A short summary shown on the blog cards.",
  "content": { "type": "doc", "content": [ { "type": "paragraph", "content": [ { "type": "text", "text": "…" } ] } ] },
  "metaTitle": "…", "metaDescription": "…", "focusKeyword": "…"
}

GET  ${API_URL}/seo/agent/queue    (see decisions and your notes)
POST ${API_URL}/seo/agent/backlinks (add a backlink opportunity)`}</pre>
        </div>
      </details>

      <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
        {posts.length === 0 && <div className="adm-card adm-empty"><b>No posts yet</b>Posts from your SEO agent will appear here.</div>}
        {posts.map((p) => {
          const s = STATUS[p.status];
          const isOpen = open === p.id;
          const actionable = p.status === "PENDING" || p.status === "CHANGES_REQUESTED" || p.status === "REJECTED";
          return (
            <article key={p.id} className="adm-card adm-card-pad">
              <div style={{ display: "flex", gap: 12, alignItems: "flex-start", flexWrap: "wrap" }}>
                <div style={{ flex: 1, minWidth: 240 }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    <b style={{ fontSize: 15.5 }}>{p.title}</b>
                    <Badge tone={s.tone}>{s.label}</Badge>
                  </div>
                  <div style={{ color: "var(--muted)", fontSize: 12.5, marginTop: 3 }}>
                    /blog/{p.slug} · sent {formatDateTime(p.createdAt)}
                    {p.focusKeyword ? ` · keyword “${p.focusKeyword}”` : ""}
                  </div>
                  {p.excerpt && <p style={{ margin: "8px 0 0", color: "var(--ink-2)" }}>{p.excerpt}</p>}
                  {p.note && (
                    <p style={{ margin: "8px 0 0", color: "var(--warn)", fontSize: 13 }}>
                      <MessageSquareWarning style={{ width: 14, height: 14, verticalAlign: -2 }} /> {p.note}
                    </p>
                  )}
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button type="button" className="adm-btn sm" onClick={() => setOpen(isOpen ? null : p.id)}>{isOpen ? "Hide preview" : "Preview"}</button>
                  {p.status === "PUBLISHED" && <a className="adm-btn sm" href={`/blog/${p.slug}`} target="_blank" rel="noreferrer">View live</a>}
                  {p.status !== "PUBLISHED" && (
                    <button type="button" className="adm-btn sm icon danger" aria-label={`Remove ${p.title}`} onClick={() => setDeleting(p)}><Trash2 /></button>
                  )}
                </div>
              </div>

              {isOpen && (
                <div style={{ marginTop: 14 }}>
                  {p.metaTitle || p.metaDescription ? (
                    <div className="adm-serp" style={{ marginTop: 0, marginBottom: 12 }}>
                      <span className="url">/blog/{p.slug}</span>
                      <span className="title">{p.metaTitle || p.title}</span>
                      <span className="desc">{p.metaDescription || p.excerpt}</span>
                    </div>
                  ) : null}
                  <div className="adm-rte-body" style={{ border: "1px solid var(--line)", borderRadius: 8, maxHeight: 360 }} dangerouslySetInnerHTML={{ __html: docToHtml(p.content) || "<p>(no content)</p>" }} />
                </div>
              )}

              {(actionable || p.status === "PUBLISHED") && (
                <div style={{ marginTop: 14, display: "grid", gap: 10 }}>
                  {actionable && (
                    <textarea
                      className="adm-textarea"
                      rows={2}
                      placeholder="Notes for the agent: what to change, or why you are rejecting it"
                      value={notes[p.id] ?? ""}
                      onChange={(e) => setNotes((n) => ({ ...n, [p.id]: e.target.value }))}
                    />
                  )}
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {actionable && (
                      <button type="button" className="adm-btn primary" disabled={Boolean(busy)} onClick={() => window.confirm("Publish this post to the website?") && void decide(p, "approve")}>
                        <Check /> {busy === p.id + "approve" ? "Publishing…" : "Approve & publish"}
                      </button>
                    )}
                    {(p.status === "PENDING") && (
                      <button type="button" className="adm-btn" disabled={Boolean(busy)} onClick={() => void decide(p, "changes")}>Ask for changes</button>
                    )}
                    {(p.status === "PENDING" || p.status === "CHANGES_REQUESTED") && (
                      <button type="button" className="adm-btn danger" disabled={Boolean(busy)} onClick={() => void decide(p, "reject")}><X /> Reject</button>
                    )}
                    {p.status === "PUBLISHED" && (
                      <button type="button" className="adm-btn" disabled={Boolean(busy)} onClick={() => window.confirm("Take this post offline? It will be hidden from the website and Google.") && void decide(p, "offline")}>
                        Take offline
                      </button>
                    )}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {confirmAuto && (
        <ConfirmDialog
          title="Turn on auto-publish?"
          confirmLabel="Turn on"
          onClose={() => setConfirmAuto(false)}
          onConfirm={() => {
            setConfirmAuto(false);
            void setAuto(true);
          }}
          message="Posts your SEO agent sends will go live on the website straight away, without waiting for your approval."
        />
      )}
      {deleting && (
        <ConfirmDialog title="Remove from the queue?" busy={busy === "delete"} onClose={() => setDeleting(null)} onConfirm={remove} message={<><b>{deleting.title}</b> will be deleted from the queue.</>} />
      )}
    </>
  );
}
