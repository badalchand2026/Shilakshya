"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Search, Trash2 } from "lucide-react";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/providers/AuthProvider";
import { useAdmin } from "../AdminProvider";
import { Badge, ConfirmDialog, Empty, Pager, Spinner, formatDateTime } from "../ui";

type AdminUser = { id: string; fullName: string; email: string; role: "ADMIN" | "USER"; isActive: boolean; createdAt: string };

const errorText = (e: unknown) => (e instanceof ApiError ? e.message : "Unable to reach the server. Please try again.");

/** Everyone with an account: turn access on or off, or delete the account. The last active admin is protected by the server. */
export default function Users() {
  const { toast, refreshCounts } = useAdmin();
  const { user: me } = useAuth();
  const [rows, setRows] = useState<AdminUser[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [role, setRole] = useState("");
  const [active, setActive] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState<AdminUser | null>(null);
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
      if (role) q.set("role", role);
      if (active) q.set("isActive", active);
      const { data } = await api<{ users: AdminUser[]; pagination: { totalUsers: number; totalPages: number } }>(`/users/admin?${q}`);
      if (id !== loadId.current) return;
      setRows(data.users);
      setTotal(data.pagination.totalUsers);
      setPages(data.pagination.totalPages || 1);
    } catch (e) {
      if (id === loadId.current) setError(errorText(e));
    } finally {
      if (id === loadId.current) setLoading(false);
    }
  }, [page, debounced, role, active]);

  useEffect(() => {
    void load();
  }, [load]);

  const toggle = async (u: AdminUser) => {
    const next = !u.isActive;
    setRows((list) => list.map((x) => (x.id === u.id ? { ...x, isActive: next } : x)));
    try {
      await api(`/users/admin/${u.id}/status`, { method: "PATCH", body: JSON.stringify({ isActive: next }) });
      toast(next ? "Account activated" : "Account deactivated");
    } catch (e) {
      toast(errorText(e), true);
      void load();
    }
  };

  const remove = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await api(`/users/admin/${deleting.id}`, { method: "DELETE" });
      toast("Account deleted");
      refreshCounts(["users"]);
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

  return (
    <>
      <div className="adm-head">
        <div>
          <h2>Users</h2>
          <p>Accounts registered on the website. Admins can sign in here.</p>
        </div>
      </div>

      <div className="adm-bar">
        <div className="adm-search">
          <Search aria-hidden />
          <input className="adm-input" type="search" placeholder="Search by name or email…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search" />
        </div>
        <select className="adm-select" style={{ width: "auto", minWidth: 130 }} aria-label="Filter by role" value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }}>
          <option value="">All roles</option>
          <option value="ADMIN">Admins</option>
          <option value="USER">Users</option>
        </select>
        <select className="adm-select" style={{ width: "auto", minWidth: 140 }} aria-label="Filter by access" value={active} onChange={(e) => { setActive(e.target.value); setPage(1); }}>
          <option value="">All accounts</option>
          <option value="true">Active</option>
          <option value="false">Deactivated</option>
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
          <Empty title="No users found">Try different words or clear the filters.</Empty>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Access</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((u) => {
                  const self = u.id === me?.id;
                  return (
                    <tr key={u.id}>
                      <td>
                        <span className="t">
                          {u.fullName} {self && <Badge tone="info">You</Badge>}
                        </span>
                        <span className="s">{u.email}</span>
                      </td>
                      <td>{u.role === "ADMIN" ? <Badge tone="gold">Admin</Badge> : <Badge>User</Badge>}</td>
                      <td style={{ color: "var(--muted)", whiteSpace: "nowrap" }}>{formatDateTime(u.createdAt)}</td>
                      <td>{u.isActive ? <Badge tone="ok">Active</Badge> : <Badge tone="danger">Deactivated</Badge>}</td>
                      <td>
                        <div className="adm-actions">
                          <button
                            type="button"
                            role="switch"
                            className="adm-switch"
                            style={{ alignSelf: "center" }}
                            aria-checked={u.isActive}
                            aria-label={`Account active: ${u.fullName}`}
                            disabled={self}
                            title={self ? "You cannot deactivate your own account" : "Turn access on or off"}
                            onClick={() => toggle(u)}
                          />
                          <button type="button" className="adm-btn sm icon danger" disabled={self} aria-label={`Delete ${u.fullName}`} onClick={() => setDeleting(u)}>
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
        {!error && total > 0 && <Pager page={page} pages={pages} total={total} label={total === 1 ? "user" : "users"} onPage={setPage} />}
      </div>

      {deleting && (
        <ConfirmDialog
          title="Delete account?"
          busy={busy}
          onClose={() => setDeleting(null)}
          onConfirm={remove}
          message={
            <>
              The account of <b>{deleting.fullName}</b> ({deleting.email}) will be removed permanently.
            </>
          }
        />
      )}
    </>
  );
}
