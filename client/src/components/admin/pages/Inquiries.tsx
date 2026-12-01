"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Mail, Phone, Search, Trash2 } from "lucide-react";
import { ApiError, api } from "@/lib/api";
import { useAdmin } from "../AdminProvider";
import { Badge, ConfirmDialog, Empty, Modal, Pager, Spinner, formatDateTime } from "../ui";

type Inquiry = {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  serviceRequired: string;
  projectType: string;
  projectDetails?: string;
  privacyAccepted?: boolean;
  status: string;
  createdAt: string;
  updatedAt?: string;
};

export const INQUIRY_STATUS: Record<string, { label: string; tone: "gold" | "info" | "ok" | "danger" }> = {
  NEW: { label: "New", tone: "gold" },
  IN_PROGRESS: { label: "In progress", tone: "info" },
  CONTACTED: { label: "Contacted", tone: "info" },
  COMPLETED: { label: "Completed", tone: "ok" },
  REJECTED: { label: "Rejected", tone: "danger" },
};

const errorText = (e: unknown) => (e instanceof ApiError ? e.message : "Unable to reach the server. Please try again.");

/** Messages sent through the contact and quote forms: read them, track progress, reply and delete. */
export default function Inquiries() {
  const { toast, refreshCounts } = useAdmin();
  const [rows, setRows] = useState<Inquiry[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Inquiry | null>(null);
  const [busy, setBusy] = useState(false);
  const loadId = useRef(0);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async () => {
    const id = ++loadId.current;
    setLoading(true);
    setError("");
    try {
      const q = new URLSearchParams({ page: String(page), limit: "15" });
      if (debounced) q.set("search", debounced);
      if (status) q.set("status", status);
      const { data } = await api<{ inquiries: Inquiry[]; pagination: { totalInquiries: number; totalPages: number } }>(`/contact/admin?${q}`);
      if (id !== loadId.current) return;
      setRows(data.inquiries);
      setTotal(data.pagination.totalInquiries);
      setPages(data.pagination.totalPages || 1);
    } catch (e) {
      if (id === loadId.current) setError(errorText(e));
    } finally {
      if (id === loadId.current) setLoading(false);
    }
  }, [page, debounced, status]);

  useEffect(() => {
    void load();
  }, [load]);

  const remove = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await api(`/contact/admin/${deleting.id}`, { method: "DELETE" });
      toast("Inquiry deleted");
      refreshCounts(["inquiries"]);
      setDeleting(null);
      setOpen(null);
      if (rows.length === 1 && page > 1) setPage(page - 1);
      else void load();
    } catch (e) {
      toast(errorText(e), true);
      setDeleting(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="adm-head">
        <div>
          <h2>Leads</h2>
          <p>People who contacted you through the website forms. Newest first.</p>
        </div>
      </div>

      <div className="adm-bar">
        <div className="adm-search">
          <Search aria-hidden />
          <input className="adm-input" type="search" placeholder="Search by name or email…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search" />
        </div>
        <select
          className="adm-select"
          style={{ width: "auto", minWidth: 160 }}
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

      <div className="adm-card">
        {error ? (
          <div style={{ padding: 20 }}>
            <div className="adm-alert" role="alert">
              {error}
            </div>
          </div>
        ) : rows.length === 0 && !loading ? (
          <Empty title={debounced || status ? "No inquiries match" : "No inquiries yet"}>Messages from the website forms will appear here.</Empty>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>From</th>
                  <th>Service</th>
                  <th>Received</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((q) => {
                  const s = INQUIRY_STATUS[q.status] ?? INQUIRY_STATUS.NEW;
                  return (
                    <tr key={q.id} style={{ cursor: "pointer" }} onClick={() => setOpen(q.id)}>
                      <td>
                        <span className="t">{q.fullName}</span>
                        <span className="s">{q.email}</span>
                      </td>
                      <td>
                        <span className="t" style={{ fontWeight: 500 }}>{q.serviceRequired}</span>
                        <span className="s">{q.projectType}</span>
                      </td>
                      <td style={{ color: "var(--muted)", whiteSpace: "nowrap" }}>{formatDateTime(q.createdAt)}</td>
                      <td>
                        <Badge tone={s.tone}>{s.label}</Badge>
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <div className="adm-actions">
                          <button type="button" className="adm-btn sm" onClick={() => setOpen(q.id)}>
                            Open
                          </button>
                          <button type="button" className="adm-btn sm icon danger" aria-label={`Delete inquiry from ${q.fullName}`} onClick={() => setDeleting(q)}>
                            <Trash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {!error && total > 0 && <Pager page={page} pages={pages} total={total} label={total === 1 ? "inquiry" : "inquiries"} onPage={setPage} />}
      </div>

      {open && (
        <InquiryDetail
          id={open}
          onClose={() => setOpen(null)}
          onChanged={() => {
            void load();
            refreshCounts(["inquiries"]);
          }}
          onDelete={(q) => setDeleting(q)}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title="Delete lead?"
          busy={busy}
          onClose={() => setDeleting(null)}
          onConfirm={remove}
          message={
            <>
              The inquiry from <b>{deleting.fullName}</b> will be removed permanently.
            </>
          }
        />
      )}
    </>
  );
}

function InquiryDetail({ id, onClose, onChanged, onDelete }: { id: string; onClose: () => void; onChanged: () => void; onDelete: (q: Inquiry) => void }) {
  const { toast } = useAdmin();
  const [q, setQ] = useState<Inquiry | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api<{ inquiry: Inquiry }>(`/contact/admin/${id}`)
      .then((env) => !cancelled && setQ(env.data.inquiry))
      .catch((e) => !cancelled && setError(errorText(e)));
    return () => {
      cancelled = true;
    };
  }, [id]);

  const changeStatus = async (next: string) => {
    if (!q) return;
    setSaving(true);
    try {
      await api(`/contact/admin/${q.id}/status`, { method: "PATCH", body: JSON.stringify({ status: next }) });
      setQ({ ...q, status: next });
      toast("Status updated");
      onChanged();
    } catch (e) {
      toast(errorText(e), true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Inquiry" onClose={onClose}>
      {error ? (
        <div className="adm-alert">{error}</div>
      ) : !q ? (
        <div style={{ textAlign: "center", padding: 24 }}>
          <Spinner />
        </div>
      ) : (
        <>
          <dl className="adm-kv">
            <dt>Name</dt>
            <dd>{q.fullName}</dd>
            <dt>Email</dt>
            <dd>
              <a href={`mailto:${q.email}`} style={{ color: "var(--brand-text)", textDecoration: "underline" }}>
                {q.email}
              </a>
            </dd>
            <dt>Phone</dt>
            <dd>{q.phone ? <a href={`tel:${q.phone}`}>{q.phone}</a> : "Not provided"}</dd>
            <dt>Service</dt>
            <dd>{q.serviceRequired}</dd>
            <dt>Project type</dt>
            <dd>{q.projectType}</dd>
            <dt>Received</dt>
            <dd>{formatDateTime(q.createdAt)}</dd>
            <dt>Details</dt>
            <dd style={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{q.projectDetails}</dd>
          </dl>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginTop: 22, paddingTop: 18, borderTop: "1px solid var(--line)" }}>
            <label className="adm-label" htmlFor="adm-inq-status">
              Status
            </label>
            <select id="adm-inq-status" className="adm-select" style={{ width: "auto", minWidth: 160 }} value={q.status} disabled={saving} onChange={(e) => changeStatus(e.target.value)}>
              {Object.entries(INQUIRY_STATUS).map(([value, s]) => (
                <option key={value} value={value}>
                  {s.label}
                </option>
              ))}
            </select>
            <span className="adm-grow" style={{ flex: 1 }} />
            <a className="adm-btn" href={`mailto:${q.email}?subject=${encodeURIComponent("Your inquiry to Shilakshya")}`}>
              <Mail /> Reply by email
            </a>
            {q.phone && (
              <a className="adm-btn" href={`tel:${q.phone}`}>
                <Phone /> Call
              </a>
            )}
            <button type="button" className="adm-btn danger" onClick={() => onDelete(q)}>
              <Trash2 /> Delete
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}
