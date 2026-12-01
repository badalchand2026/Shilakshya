"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { ApiError, api } from "@/lib/api";
import { resourceByKey, slugify } from "@/lib/admin/resources";
import type { Field, ListResult, Option, Resource, Row, Values } from "@/lib/admin/types";
import { useAdmin } from "./AdminProvider";
import FieldInput from "./FieldInput";
import { ConfirmDialog, Empty, Modal, Pager, Spinner } from "./ui";

const errorText = (e: unknown) => (e instanceof ApiError ? e.message : "Unable to reach the server. Please try again.");

/* ------------------------------------------------------------------ list page */
export default function ResourceManager({ resource }: { resource: Resource }) {
  const { toast, refreshCounts } = useAdmin();
  const [result, setResult] = useState<ListResult>({ rows: [], total: 0, pages: 1, page: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [deleting, setDeleting] = useState<Row | null>(null);
  const [busyDelete, setBusyDelete] = useState(false);
  const loadId = useRef(0);

  const isServer = resource.paged === "server";
  const limit = resource.pageSize ?? 20;

  // wait a moment after typing before searching
  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  // Server-paged lists reload when the page, search or filters change; client-paged lists are fetched once.
  const query = isServer ? JSON.stringify({ page, debounced, filters }) : "";

  const load = useCallback(async () => {
    const id = ++loadId.current;
    setLoading(true);
    setError("");
    try {
      let path = resource.endpoint;
      if (isServer) {
        const q = new URLSearchParams({ page: String(page), limit: String(limit) });
        if (debounced) q.set("search", debounced);
        Object.entries(filters).forEach(([k, v]) => v && q.set(k, v));
        path += `?${q}`;
      }
      const env = await api<unknown>(path);
      if (id === loadId.current) setResult(resource.parse(env));
    } catch (e) {
      if (id === loadId.current) setError(errorText(e));
    } finally {
      if (id === loadId.current) setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resource, isServer, limit, query]);

  useEffect(() => {
    void load();
  }, [load]);

  // client-paged lists are filtered and cut into pages here
  const view = useMemo(() => {
    if (isServer) return result;
    let rows = result.rows;
    if (debounced) rows = rows.filter((r) => resource.titleOf(r).toLowerCase().includes(debounced.toLowerCase()));
    Object.entries(filters).forEach(([k, v]) => {
      if (v) rows = rows.filter((r) => String(r[k]) === v);
    });
    const pages = Math.max(1, Math.ceil(rows.length / limit));
    const current = Math.min(page, pages);
    return { rows: rows.slice((current - 1) * limit, current * limit), total: rows.length, pages, page: current };
  }, [isServer, result, debounced, filters, resource, limit, page]);

  const filtered = Boolean(debounced) || Object.values(filters).some(Boolean);
  const canReorder = resource.reorder && !filtered && view.pages === 1;

  const toggleStatus = async (row: Row) => {
    const s = resource.status!;
    const next = s.mode === "field" && s.on ? (row[s.key] === s.on ? s.off : s.on) : !row[s.key];
    // show the change at once, then confirm with the server
    setResult((r) => ({ ...r, rows: r.rows.map((x) => (x.id === row.id ? { ...x, [s.key]: next } : x)) }));
    try {
      if (s.mode === "endpoint") {
        await api(`${resource.endpoint}/${row.id}/status`, { method: "PATCH", body: JSON.stringify({ isPublished: next }) });
      } else if (resource.multipart) {
        const fd = new FormData();
        fd.append(s.key, String(next));
        await api(`${resource.endpoint}/${row.id}`, { method: "PATCH", body: fd });
      } else {
        await api(`${resource.endpoint}/${row.id}`, { method: "PATCH", body: JSON.stringify({ [s.key]: next }) });
      }
      toast("Saved");
    } catch (e) {
      toast(errorText(e), true);
      void load();
    }
  };

  const move = async (row: Row, dir: -1 | 1) => {
    const ids = view.rows.map((r) => r.id as string);
    const i = ids.indexOf(row.id);
    const j = i + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    setResult((r) => ({ ...r, rows: ids.map((id) => r.rows.find((x) => x.id === id)!) }));
    try {
      await api(`${resource.endpoint}/reorder`, { method: "PATCH", body: JSON.stringify({ ids }) });
      toast("Order saved");
    } catch (e) {
      toast(errorText(e), true);
    }
    void load();
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusyDelete(true);
    try {
      await api(`${resource.endpoint}/${deleting.id}`, { method: "DELETE" });
      toast(`${resource.singular[0].toUpperCase()}${resource.singular.slice(1)} deleted`);
      refreshCounts([resource.key]);
      setDeleting(null);
      if (view.rows.length === 1 && page > 1) setPage(page - 1);
      else void load();
    } catch (e) {
      toast(errorText(e), true);
      setDeleting(null);
    } finally {
      setBusyDelete(false);
    }
  };

  const columns = resource.columns;

  return (
    <>
      <div className="adm-head">
        <div style={{ flex: 1, minWidth: 220 }}>
          <h2>{resource.title}</h2>
          <p>{resource.description}</p>
        </div>
        <button type="button" className="adm-btn primary" onClick={() => setEditing("new")}>
          <Plus /> Add {resource.singular}
        </button>
      </div>

      <div className="adm-bar">
        {resource.search !== false && (
          <div className="adm-search">
            <Search aria-hidden />
            <input className="adm-input" type="search" placeholder={`Search ${resource.title.toLowerCase()}…`} value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search" />
          </div>
        )}
        {resource.filters?.map((f) => (
          <select
            key={f.name}
            className="adm-select"
            style={{ width: "auto", minWidth: 150 }}
            aria-label={f.label}
            value={filters[f.name] ?? ""}
            onChange={(e) => {
              setFilters((cur) => ({ ...cur, [f.name]: e.target.value }));
              setPage(1);
            }}
          >
            <option value="">{f.label}</option>
            {f.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        ))}
        {loading && <Spinner />}
      </div>

      <div className="adm-card">
        {error ? (
          <div style={{ padding: 20 }}>
            <div className="adm-alert" role="alert">
              {error}{" "}
              <button type="button" className="adm-btn sm" onClick={() => void load()} style={{ marginLeft: 8 }}>
                Try again
              </button>
            </div>
          </div>
        ) : view.rows.length === 0 && !loading ? (
          <Empty title={filtered ? "Nothing matches your search" : `No ${resource.title.toLowerCase()} yet`}>
            {filtered ? "Try different words or clear the filters." : `Add your first ${resource.singular} with the button above.`}
          </Empty>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  {columns.map((c, i) => (
                    <th key={i} style={c.width ? { width: c.width } : undefined}>
                      {c.label}
                    </th>
                  ))}
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {view.rows.map((row, index) => (
                  <tr key={row.id}>
                    {columns.map((c, i) => (
                      <td key={i}>{c.render(row)}</td>
                    ))}
                    <td>
                      <div className="adm-actions">
                        {canReorder && (
                          <>
                            <button type="button" className="adm-btn ghost icon sm" disabled={index === 0} onClick={() => move(row, -1)} aria-label="Move up">
                              <ArrowUp />
                            </button>
                            <button type="button" className="adm-btn ghost icon sm" disabled={index === view.rows.length - 1} onClick={() => move(row, 1)} aria-label="Move down">
                              <ArrowDown />
                            </button>
                          </>
                        )}
                        {resource.status && (
                          <button
                            type="button"
                            role="switch"
                            className="adm-switch"
                            style={{ alignSelf: "center" }}
                            aria-checked={resource.status.on ? row[resource.status.key] === resource.status.on : Boolean(row[resource.status.key])}
                            aria-label={`${resource.status.label?.[0] ?? "Published"}: ${resource.titleOf(row)}`}
                            title={resource.status.label ? `${resource.status.label[0]} / ${resource.status.label[1]}` : "Show or hide on the website"}
                            onClick={() => toggleStatus(row)}
                          />
                        )}
                        <button type="button" className="adm-btn sm" onClick={() => setEditing(row)}>
                          <Pencil /> Edit
                        </button>
                        {resource.canDelete && (
                          <button type="button" className="adm-btn sm icon danger" onClick={() => setDeleting(row)} aria-label={`Delete ${resource.titleOf(row)}`}>
                            <Trash2 />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!error && view.total > 0 && <Pager page={view.page} pages={view.pages} total={view.total} label={view.total === 1 ? resource.singular : `${resource.singular}s`} onPage={setPage} />}
      </div>

      {editing && (
        <RecordForm
          resource={resource}
          row={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            refreshCounts([resource.key]);
            void load();
          }}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title={`Delete ${resource.singular}?`}
          busy={busyDelete}
          onClose={() => setDeleting(null)}
          onConfirm={confirmDelete}
          message={
            <>
              <b>{resource.titleOf(deleting)}</b> will be removed permanently. This cannot be undone.
              {resource.deleteNote && <div className="adm-help" style={{ marginTop: 8 }}>{resource.deleteNote}</div>}
            </>
          }
        />
      )}
    </>
  );
}

/* ------------------------------------------------------------------ form */
const blank = (f: Field): unknown => {
  if (f.defaultValue !== undefined) return f.defaultValue;
  if (f.type === "toggle") return false;
  if (f.type === "list" || f.type === "multiselect") return [];
  if (f.type === "links") return {};
  if (f.type === "richtext") return null;
  return "";
};

function initialValues(resource: Resource, row: Row | null): Values {
  const values: Values = {};
  for (const f of resource.fields) {
    if (f.type === "image") continue;
    let v = row ? row[f.name] : undefined;
    if (row && f.name === "tagIds") v = (row.tags ?? []).map((t: Row) => t.tag?.id).filter(Boolean);
    if (row && f.type === "date" && v) v = String(v).slice(0, 10);
    values[f.name] = v === undefined || v === null ? blank(f) : v;
  }
  return values;
}

const isEmpty = (f: Field, v: unknown) =>
  v === undefined || v === null || (typeof v === "string" && v.trim() === "") || (Array.isArray(v) && v.length === 0) || (f.type === "richtext" && !v);

function RecordForm({ resource, row, onClose, onSaved }: { resource: Resource; row: Row | null; onClose: () => void; onSaved: () => void }) {
  const { toast } = useAdmin();
  const isEdit = row !== null;
  const [values, setValues] = useState<Values>(() => initialValues(resource, row));
  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [options, setOptions] = useState<Record<string, Option[]>>({});
  const slugTouched = useRef(isEdit);

  // options for category / tag pickers come from the other resources
  useEffect(() => {
    let cancelled = false;
    for (const f of resource.fields.filter((x) => x.optionsFrom)) {
      const source = resourceByKey(f.optionsFrom!);
      if (!source) continue;
      api<unknown>(source.paged === "server" ? `${source.endpoint}?limit=100` : source.endpoint)
        .then((env) => {
          if (cancelled) return;
          const label = f.optionLabel ?? "name";
          setOptions((o) => ({ ...o, [f.name]: source.parse(env).rows.map((r) => ({ value: r.id as string, label: String(r[label] ?? r.title ?? r.id) })) }));
        })
        .catch(() => undefined);
    }
    return () => {
      cancelled = true;
    };
  }, [resource]);

  const set = (field: Field, value: unknown) => {
    setValues((cur) => {
      const next = { ...cur, [field.name]: value };
      // a slug follows its source field until it is edited by hand
      if (field.type === "slug") slugTouched.current = true;
      for (const f of resource.fields) {
        if (f.type === "slug" && f.slugFrom === field.name && !slugTouched.current) next[f.name] = slugify(String(value ?? ""));
      }
      return next;
    });
    setErrors((e) => (e[field.name] ? { ...e, [field.name]: "" } : e));
  };

  const validate = () => {
    const found: Record<string, string> = {};
    for (const f of resource.fields) {
      if (f.type === "image") {
        if (f.required && !isEdit && !files[f.file ?? f.name]) found[f.name] = "Please choose an image.";
        continue;
      }
      const v = values[f.name];
      if (f.required && isEmpty(f, v) && f.type !== "toggle") found[f.name] = "This field is required.";
      else if (f.type === "number" && !isEmpty(f, v)) {
        const n = Number(v);
        if (Number.isNaN(n)) found[f.name] = "Enter a number.";
        else if (f.min !== undefined && n < f.min) found[f.name] = `Must be at least ${f.min}.`;
        else if (f.max !== undefined && n > f.max) found[f.name] = `Must be at most ${f.max}.`;
      } else if (f.type === "slug" && !isEmpty(f, v) && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(v))) {
        found[f.name] = "Use lowercase letters, numbers and single hyphens only.";
      } else if (f.type === "url" && !isEmpty(f, v) && !/^https?:\/\//i.test(String(v))) {
        found[f.name] = "Enter a full web address starting with https://";
      }
    }
    return found;
  };

  const buildBody = (): FormData | string => {
    if (resource.multipart) {
      const fd = new FormData();
      for (const f of resource.fields) {
        if (f.type === "image") {
          const file = files[f.file ?? f.name];
          if (file) fd.append(f.file ?? f.name, file);
          continue;
        }
        const v = values[f.name];
        if (f.type === "toggle") fd.append(f.name, String(Boolean(v)));
        else if (f.type === "list" || f.type === "multiselect") fd.append(f.name, JSON.stringify(v ?? []));
        else if (f.type === "links") {
          const links = Object.fromEntries(Object.entries((v as Record<string, string>) ?? {}).map(([k, u]) => [k, u.trim()]).filter(([, u]) => u));
          fd.append(f.name, JSON.stringify(links));
        } else if (f.type === "number") {
          if (!isEmpty(f, v)) fd.append(f.name, String(Number(v)));
        } else {
          const s = String(v ?? "").trim();
          // when editing, an emptied optional text box clears the saved value
          if (s || (isEdit && !f.required && (f.type === "text" || f.type === "textarea"))) fd.append(f.name, s);
        }
      }
      return fd;
    }

    const body: Record<string, unknown> = {};
    for (const f of resource.fields) {
      const v = values[f.name];
      if (f.type === "toggle") body[f.name] = Boolean(v);
      else if (f.type === "list" || f.type === "multiselect") body[f.name] = v ?? [];
      else if (f.type === "number") {
        if (!isEmpty(f, v)) body[f.name] = Number(v);
      } else if (f.type === "richtext") {
        if (v) body[f.name] = v;
        else if (isEdit) body[f.name] = null;
      } else {
        const s = String(v ?? "").trim();
        if (s) body[f.name] = s;
        else if (isEdit && f.nullable) body[f.name] = null;
      }
    }
    return JSON.stringify(body);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) {
      setFormError("Please fix the highlighted fields.");
      return;
    }
    setBusy(true);
    try {
      await api(isEdit ? `${resource.endpoint}/${row!.id}` : resource.endpoint, { method: isEdit ? "PATCH" : "POST", body: buildBody() });
      toast(isEdit ? "Changes saved" : `${resource.singular[0].toUpperCase()}${resource.singular.slice(1)} added`);
      onSaved();
    } catch (err) {
      if (err instanceof ApiError && Array.isArray(err.fieldErrors) && err.fieldErrors.length) {
        const mapped: Record<string, string> = {};
        err.fieldErrors.forEach(({ field, message }) => {
          const name = String(field).split(".")[0];
          if (resource.fields.some((f) => f.name === name)) mapped[name] = message;
        });
        setErrors(mapped);
      }
      setFormError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      title={isEdit ? `Edit ${resource.singular}` : `Add ${resource.singular}`}
      size="wide"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="adm-btn" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" form="adm-record-form" className="adm-btn primary" disabled={busy}>
            {busy ? "Saving…" : isEdit ? "Save changes" : `Add ${resource.singular}`}
          </button>
        </>
      }
    >
      <form id="adm-record-form" onSubmit={submit} noValidate>
        {formError && (
          <div className="adm-alert" role="alert" style={{ marginBottom: 16 }}>
            {formError}
          </div>
        )}
        <div className="adm-form">
          {resource.fields.map((f) => (
            <div key={f.name} className={f.full || f.type === "richtext" || f.type === "image" || f.type === "links" ? "full" : undefined}>
              <FieldInput
                field={f}
                value={values[f.name]}
                onChange={(v) => set(f, v)}
                error={errors[f.name]}
                options={options[f.name]}
                file={files[f.file ?? f.name]}
                onFile={(file) => {
                  setFiles((cur) => ({ ...cur, [f.file ?? f.name]: file }));
                  setErrors((er) => ({ ...er, [f.name]: "" }));
                }}
                existingImage={row ? (row[f.imageKey ?? "imageUrl"] as string | undefined) : null}
              />
            </div>
          ))}
        </div>
      </form>
    </Modal>
  );
}
