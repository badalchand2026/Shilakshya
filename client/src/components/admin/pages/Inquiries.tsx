"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { ApiError, api } from "@/lib/api";
import { useAdmin } from "../AdminProvider";
import LeadCard, { INQUIRY_STATUS, SOURCE_LABEL, type Lead } from "../LeadCard";
import { ConfirmDialog, Pager, Spinner } from "../ui";

// the sidebar, dashboard and analytics pages import this from here
export { INQUIRY_STATUS };

const errorText = (e: unknown) => (e instanceof ApiError ? e.message : "Unable to reach the server. Please try again.");

const blank = { name: "", phone: "", email: "", address: "", message: "", source: "meta-ads" };
const PAGE_SIZE = 20;

/** Enquiries from the website forms plus leads the team adds by hand. */
export default function Inquiries() {
  const { toast, refreshCounts } = useAdmin();
  const [rows, setRows] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState<Lead | null>(null);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [open, setOpen] = useState(false);
  const loadId = useRef(0);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(
    async (silent = false) => {
      const id = ++loadId.current;
      if (!silent) setLoading(true);
      setError("");
      try {
        const q = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
        if (debounced) q.set("search", debounced);
        if (status) q.set("status", status);
        const { data } = await api<{ inquiries: Lead[]; pagination: { totalInquiries: number; totalPages: number } }>(`/contact/admin?${q}`);
        if (id !== loadId.current) return;
        setRows(data.inquiries);
        setTotal(data.pagination.totalInquiries);
        setPages(data.pagination.totalPages || 1);
      } catch (e) {
        if (id === loadId.current && !silent) setError(errorText(e));
      } finally {
        if (id === loadId.current) setLoading(false);
      }
    },
    [page, debounced, status],
  );

  useEffect(() => {
    void load();
  }, [load]);

  // the list refreshes by itself every minute, but not while the tab is hidden
  useEffect(() => {
    const t = setInterval(() => {
      if (!document.hidden) void load(true);
    }, 60_000);
    return () => clearInterval(t);
  }, [load]);

  const changeStatus = async (id: string, next: string) => {
    const before = rows;
    setRows((list) => list.map((q) => (q.id === id ? { ...q, status: next } : q)));
    try {
      await api(`/contact/admin/${id}/status`, { method: "PATCH", body: JSON.stringify({ status: next }) });
      toast("Status updated");
      refreshCounts(["inquiries"]);
    } catch (e) {
      setRows(before);
      toast(errorText(e), true);
    }
  };

  const remove = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await api(`/contact/admin/${deleting.id}`, { method: "DELETE" });
      toast("Lead deleted");
      refreshCounts(["inquiries"]);
      setDeleting(null);
      if (rows.length === 1 && page > 1) setPage(page - 1);
      else void load();
    } catch (e) {
      toast(errorText(e), true);
      setDeleting(null);
    } finally {
      setBusy(false);
    }
  };

  const set = (k: keyof typeof blank, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!form.phone.trim() && !form.email.trim()) {
      setFormError("Enter a phone number or an email (or both).");
      return;
    }
    setSaving(true);
    try {
      await api("/contact/admin", { method: "POST", body: JSON.stringify(form) });
      setForm(blank);
      toast("Lead added — your team can see it now.");
      refreshCounts(["inquiries"]);
      if (page !== 1 || debounced || status) {
        setSearch("");
        setStatus("");
        setPage(1);
      } else void load();
    } catch (err) {
      setFormError(errorText(err));
    } finally {
      setSaving(false);
    }
  };

  const filtered = Boolean(debounced || status);

  return (
    <>
      <div className="adm-head">
        <div style={{ flex: 1, minWidth: 220 }}>
          <h2>Leads</h2>
          <p>Enquiries from the website forms and the leads you add by hand.</p>
        </div>
      </div>

      <div className="adm-note" style={{ marginBottom: 16 }}>
        Leads from the website forms appear here. You can also add a lead by hand so the whole team sees it. This list refreshes by itself every minute.
      </div>

      <details className="adm-connect" open={open} onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}>
        <summary>
          <b>+ Add a lead manually</b>
        </summary>
        <form onSubmit={add} style={{ marginTop: 12 }} noValidate>
          {formError && (
            <div className="adm-alert" role="alert" style={{ marginBottom: 14 }}>
              {formError}
            </div>
          )}
          <div className="adm-field">
            <label className="adm-label" htmlFor="ml-name">Name *</label>
            <input id="ml-name" className="adm-input" type="text" value={form.name} maxLength={100} required onChange={(e) => set("name", e.target.value)} />
          </div>
          <div className="adm-field">
            <label className="adm-label" htmlFor="ml-phone">Phone number</label>
            <input id="ml-phone" className="adm-input" type="text" inputMode="tel" value={form.phone} maxLength={20} placeholder="98XXXXXXXX" onChange={(e) => set("phone", e.target.value)} />
          </div>
          <div className="adm-field">
            <label className="adm-label" htmlFor="ml-email">Email</label>
            <input id="ml-email" className="adm-input" type="text" inputMode="email" value={form.email} maxLength={255} onChange={(e) => set("email", e.target.value)} />
            <span className="adm-help">Enter a phone number or an email (or both).</span>
          </div>
          <div className="adm-field">
            <label className="adm-label" htmlFor="ml-address">Address</label>
            <input id="ml-address" className="adm-input" type="text" value={form.address} maxLength={200} onChange={(e) => set("address", e.target.value)} />
          </div>
          <div className="adm-field">
            <label className="adm-label" htmlFor="ml-source">Where did this lead come from?</label>
            <select id="ml-source" className="adm-select" value={form.source} onChange={(e) => set("source", e.target.value)}>
              {Object.entries(SOURCE_LABEL).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="adm-field">
            <label className="adm-label" htmlFor="ml-msg">Short message / notes</label>
            <textarea id="ml-msg" className="adm-textarea" value={form.message} maxLength={600} rows={3} onChange={(e) => set("message", e.target.value)} />
            <span className="adm-help">{form.message.length}/600</span>
          </div>
          <button className="adm-btn primary" type="submit" disabled={saving}>
            {saving ? "Saving…" : "Add lead"}
          </button>
        </form>
      </details>

      <section className="an-panel">
        <h3>Enquiries{total ? ` (${total})` : ""}</h3>
        <div className="sub">Website forms and leads added by the team</div>

        <div className="adm-bar" style={{ marginBottom: 14 }}>
          <div className="adm-search">
            <Search aria-hidden />
            <input className="adm-input" type="search" placeholder="Search by name or email…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search leads" />
          </div>
          <select
            className="adm-select"
            style={{ width: "auto", minWidth: 150 }}
            aria-label="Filter by status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            {Object.entries(INQUIRY_STATUS).map(([value, s]) => (
              <option key={value} value={value}>
                {s.label}
              </option>
            ))}
          </select>
          {loading && <Spinner />}
        </div>

        {error ? (
          <div className="adm-alert" role="alert">
            {error}{" "}
            <button type="button" className="adm-btn sm" onClick={() => void load()} style={{ marginLeft: 8 }}>
              Try again
            </button>
          </div>
        ) : rows.length === 0 && !loading ? (
          <div className="an-empty">
            <b>{filtered ? "No leads match" : "No enquiries yet"}</b>
            {filtered ? "Try different words or clear the filters." : "They appear here as soon as someone submits a form on the website or you add a lead by hand."}
          </div>
        ) : (
          rows.map((q) => <LeadCard key={q.id} lead={q} onStatus={(id, s) => void changeStatus(id, s)} onDelete={setDeleting} />)
        )}

        {!error && total > PAGE_SIZE && (
          <div style={{ marginTop: 6 }}>
            <Pager page={page} pages={pages} total={total} label={total === 1 ? "lead" : "leads"} onPage={setPage} />
          </div>
        )}
      </section>

      {deleting && (
        <ConfirmDialog
          title="Delete lead?"
          busy={busy}
          onClose={() => setDeleting(null)}
          onConfirm={remove}
          message={
            <>
              The lead from <b>{deleting.fullName}</b> will be removed permanently.
            </>
          }
        />
      )}
    </>
  );
}
