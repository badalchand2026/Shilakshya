"use client";

import { Trash2 } from "lucide-react";

export const INQUIRY_STATUS: Record<string, { label: string; tone: "gold" | "info" | "ok" | "danger" }> = {
  NEW: { label: "New", tone: "gold" },
  IN_PROGRESS: { label: "In progress", tone: "info" },
  CONTACTED: { label: "Contacted", tone: "info" },
  COMPLETED: { label: "Completed", tone: "ok" },
  REJECTED: { label: "Rejected", tone: "danger" },
};

export type Lead = {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  address?: string | null;
  source?: string | null;
  isManual?: boolean;
  serviceRequired: string;
  projectType: string;
  projectDetails?: string;
  status: string;
  createdAt: string;
};

export const SOURCE_LABEL: Record<string, string> = {
  "meta-ads": "Meta Ads",
  phone: "Phone call",
  "walk-in": "Walk-in",
  referral: "Referral",
  other: "Other",
};

const TAG: Record<string, string> = { NEW: "new", IN_PROGRESS: "contacted", CONTACTED: "contacted", COMPLETED: "won", REJECTED: "lost" };

export const ago = (iso: string) => {
  const d = new Date(iso);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
};

/** One enquiry: who, how to reach them, what they asked and where it stands. */
export default function LeadCard({ lead: q, compact, onStatus, onDelete }: { lead: Lead; compact?: boolean; onStatus: (id: string, status: string) => void; onDelete?: (lead: Lead) => void }) {
  const st = INQUIRY_STATUS[q.status] ?? INQUIRY_STATUS.NEW;
  const source = q.source ? SOURCE_LABEL[q.source] : null;
  return (
    <div className="an-lead">
      <div className="top">
        <span className="who">{q.fullName || "Someone"}</span>
        <span className={`an-tag ${TAG[q.status] ?? "new"}`}>{st.label}</span>
        {source && <span className="an-tag src">{source}</span>}
        {q.isManual && <span className="an-tag manual">Added by team</span>}
        <span className="when" title={new Date(q.createdAt).toLocaleString()}>{ago(q.createdAt)}</span>
      </div>
      <div className="meta">
        {q.phone && <a href={`tel:${q.phone}`}>📞 {q.phone}</a>}
        {q.email && <a href={`mailto:${q.email}`}>✉ {q.email}</a>}
        {!q.isManual && q.serviceRequired && <span>🔧 {q.serviceRequired}</span>}
        {!q.isManual && q.projectType && <span>🏗 {q.projectType}</span>}
        {q.address && <span>🏠 {q.address}</span>}
      </div>
      {q.projectDetails && !(q.isManual && q.projectDetails === "No notes added.") && <div className="msg">{q.projectDetails}</div>}
      {!compact && (
        <div className="act">
          <select value={q.status} aria-label={`Status of ${q.fullName}`} onChange={(e) => onStatus(q.id, e.target.value)}>
            {Object.entries(INQUIRY_STATUS).map(([value, s]) => (
              <option key={value} value={value}>
                {s.label}
              </option>
            ))}
          </select>
          {onDelete && (
            <button type="button" className="an-del" aria-label={`Delete lead from ${q.fullName}`} title="Delete this lead" onClick={() => onDelete(q)}>
              <Trash2 />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
