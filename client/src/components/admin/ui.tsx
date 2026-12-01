"use client";

import { useEffect } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

/** Dialog with a title, body and footer. Esc and a click on the dark backdrop close it. */
export function Modal({
  title,
  onClose,
  children,
  footer,
  size,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "narrow" | "wide";
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div className="adm-modal-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`adm-modal${size ? ` ${size}` : ""}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="adm-modal-h">
          <h3>{title}</h3>
          <button type="button" className="adm-btn ghost icon sm" onClick={onClose} aria-label="Close">
            <X />
          </button>
        </div>
        <div className="adm-modal-b">{children}</div>
        {footer && <div className="adm-modal-f">{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel = "Delete",
  busy,
  onConfirm,
  onClose,
}: {
  title: string;
  message: React.ReactNode;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal
      title={title}
      size="narrow"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="adm-btn" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="button" className="adm-btn solid-danger" onClick={onConfirm} disabled={busy}>
            {busy ? "Working…" : confirmLabel}
          </button>
        </>
      }
    >
      <div style={{ lineHeight: 1.6 }}>{message}</div>
    </Modal>
  );
}

export function Pager({ page, pages, total, label, onPage }: { page: number; pages: number; total: number; label: string; onPage: (p: number) => void }) {
  return (
    <div className="adm-foot">
      <span>
        {total} {label}
      </span>
      {pages > 1 && (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button type="button" className="adm-btn sm icon" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page">
            <ChevronLeft />
          </button>
          <span>
            Page {page} of {pages}
          </span>
          <button type="button" className="adm-btn sm icon" disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Next page">
            <ChevronRight />
          </button>
        </div>
      )}
    </div>
  );
}

export const Badge = ({ tone, children }: { tone?: "ok" | "warn" | "info" | "danger" | "gold"; children: React.ReactNode }) => (
  <span className={`adm-badge${tone ? ` ${tone}` : ""}`}>{children}</span>
);

export const Spinner = () => <span className="adm-spin" aria-label="Loading" />;

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="adm-empty">
      <b>{title}</b>
      {children}
    </div>
  );
}

export const formatDateTime = (iso?: string | null) =>
  iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(iso)) : "—";

export const formatDay = (iso?: string | null) =>
  iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso)) : "—";
