"use client";

import { useEffect, useState } from "react";
import { ApiError, api } from "@/lib/api";
import { useAdmin } from "./AdminProvider";
import { Panel, type PeriodInquiry } from "./analytics";
import LeadCard from "./LeadCard";

/** Enquiries received in the chosen period. The full list adds a status menu to each one. */
export default function EnquiryList({ items, compact }: { items: PeriodInquiry[]; compact?: boolean }) {
  const { toast, refreshCounts } = useAdmin();
  const [rows, setRows] = useState(items);
  useEffect(() => setRows(items), [items]);
  const shown = compact ? rows.slice(0, 5) : rows;

  const setStatus = async (id: string, status: string) => {
    const before = rows;
    setRows((list) => list.map((q) => (q.id === id ? { ...q, status } : q)));
    try {
      await api(`/contact/admin/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
      toast("Status updated");
      refreshCounts(["inquiries"]);
    } catch (e) {
      setRows(before);
      toast(e instanceof ApiError ? e.message : "Unable to reach the server. Please try again.", true);
    }
  };

  return (
    <Panel title={`Enquiries${rows.length ? ` (${rows.length})` : ""}`} sub="Website forms and leads added by the team">
      {shown.length === 0 ? (
        <div className="an-empty">
          <b>No enquiries in this period</b>
          They appear here as soon as someone submits a form on the website or you add a lead by hand.
        </div>
      ) : (
        shown.map((q) => <LeadCard key={q.id} lead={q} compact={compact} onStatus={(id, s) => void setStatus(id, s)} />)
      )}
    </Panel>
  );
}
