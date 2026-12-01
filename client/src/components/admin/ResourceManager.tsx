"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ChevronLeft, Plus, Search, Trash2 } from "lucide-react";
import { ApiError, api } from "@/lib/api";
import { resourceByKey, slugify } from "@/lib/admin/resources";
import type { Field, ListResult, Option, Resource, Row, Values } from "@/lib/admin/types";
import { useAdmin } from "./AdminProvider";
import FieldInput from "./FieldInput";
import { ConfirmDialog, Pager, Spinner } from "./ui";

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
  const [selected, setSelected] = useState<Row | "new" | null>(null);
  const [onDetail, setOnDetail] = useState(false); // phones show the list and the editor as two screens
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
      setSelected(null);
      setOnDetail(false);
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
  const thumbCol = columns[0] && columns[0].label === "" ? columns[0] : null;

  // open the first record when nothing is open (like the live admin); never while adding a new one
  useEffect(() => {
    if (selected === null && view.rows.length > 0) setSelected(view.rows[0]);
  }, [selected, view.rows]);

  const openRow = (row: Row) => {
    setSelected(row);
    setOnDetail(true);
  };
  const startNew = () => {
    setSelected("new");
    setOnDetail(true);
  };
  const current = selected && selected !== "new" ? (view.rows.find((r) => r.id === selected.id) ?? null) : null;

  // the open record vanished from the list (deleted, filtered out, other page): open the first one instead
  useEffect(() => {
    if (selected && selected !== "new" && !current && !loading) setSelected(view.rows[0] ?? null);
  }, [selected, current, loading, view.rows]);
  const currentIndex = current ? view.rows.findIndex((r) => r.id === current.id) : -1;
  const statusOn = (row: Row) => {
    const s = resource.status;
    if (!s) return null;
    return s.on ? row[s.key] === s.on : Boolean(row[s.key]);
  };

  return (
    <>
      <div className="adm-head">
        <div style={{ flex: 1, minWidth: 220 }}>
          <h2>{resource.title}</h2>
          <p>{resource.description}</p>
        </div>
      </div>

      <div className={`adm-split${onDetail ? " on-detail" : ""}`}>
        <div className="adm-pane adm-pane-list">
          <div className="adm-pane-top">
            <button type="button" className="adm-btn primary sm" onClick={startNew}>
              <Plus /> Add {resource.singular}
            </button>
            <span className="adm-count-note">{view.total}</span>
          </div>
          {resource.search !== false && (
            <div className="adm-pane-find">
              <Search aria-hidden />
              <input className="adm-input" type="text" placeholder={`Search ${resource.title.toLowerCase()}…`} value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search" />
              {search && (
                <button type="button" className="adm-pane-find-x" aria-label="Clear search" onClick={() => setSearch("")}>
                  ✕
                </button>
              )}
            </div>
          )}
          {resource.filters && resource.filters.length > 0 && (
            <div className="adm-pane-filters">
              {resource.filters.map((f) => (
                <select
                  key={f.name}
                  className="adm-select"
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
            </div>
          )}

          <div className="adm-pane-scroll">
            {error ? (
              <div className="adm-alert" role="alert" style={{ margin: 8 }}>
                {error}{" "}
                <button type="button" className="adm-btn sm" onClick={() => void load()} style={{ marginLeft: 8 }}>
                  Try again
                </button>
              </div>
            ) : (
              <>
                {view.rows.map((row, i) => {
                  const on = current?.id === row.id;
                  const published = statusOn(row);
                  return (
                    <button key={row.id} type="button" className={`adm-lrow${on ? " on" : ""}`} onClick={() => openRow(row)}>
                      <span className="adm-lrow-idx">{(view.page - 1) * limit + i + 1}</span>
                      {thumbCol && <span className="adm-lrow-thumb">{thumbCol.render(row)}</span>}
                      <span className="adm-lrow-ttl">{resource.titleOf(row)}</span>
                      {published !== null && <span className={`adm-lrow-dot${published ? " live" : ""}`} title={published ? "Visible on the website" : "Hidden"} />}
                    </button>
                  );
                })}
                {loading && view.rows.length === 0 && (
                  <p className="adm-pane-none">
                    <Spinner />
                  </p>
                )}
                {!loading && view.rows.length === 0 && (
                  <p className="adm-pane-none">{filtered ? `Nothing matches your search.` : `No ${resource.title.toLowerCase()} yet – press Add ${resource.singular}.`}</p>
                )}
              </>
            )}
          </div>
          {!error && view.pages > 1 && <Pager page={view.page} pages={view.pages} total={view.total} label={view.total === 1 ? resource.singular : `${resource.singular}s`} onPage={setPage} />}
        </div>

        <div className="adm-pane adm-pane-edit">
          {selected === null || (selected !== "new" && !current) ? (
            <div className="adm-pane-blank">
              <p>{loading ? "Loading…" : `No ${resource.title.toLowerCase()} yet.`}</p>
              {!loading && (
                <button type="button" className="adm-btn primary" onClick={startNew}>
                  <Plus /> Add {resource.singular}
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="adm-edit-top">
                <button type="button" className="adm-btn ghost icon sm adm-back" aria-label="Back to the list" onClick={() => setOnDetail(false)}>
                  <ChevronLeft />
                </button>
                <h3>{current ? resource.titleOf(current) : `New ${resource.singular}`}</h3>
                <div className="adm-edit-acts">
                  {current && canReorder && (
                    <>
                      <button type="button" className="adm-btn ghost icon sm" title="Move up" aria-label="Move up" disabled={currentIndex <= 0} onClick={() => move(current, -1)}>
                        <ArrowUp />
                      </button>
                      <button type="button" className="adm-btn ghost icon sm" title="Move down" aria-label="Move down" disabled={currentIndex === view.rows.length - 1} onClick={() => move(current, 1)}>
                        <ArrowDown />
                      </button>
                    </>
                  )}
                  {current && resource.canDelete && (
                    <button type="button" className="adm-btn ghost icon sm danger-hover" title={`Delete this ${resource.singular}`} aria-label="Delete" onClick={() => setDeleting(current)}>
                      <Trash2 />
                    </button>
                  )}
                </div>
              </div>
              <RecordForm
                key={current ? String(current.id) : "new"}
                resource={resource}
                row={current}
                onSaved={(savedId) => {
                  refreshCounts([resource.key]);
                  if (selected === "new") setSelected(savedId ? ({ id: savedId } as Row) : null);
                  void load();
                }}
              />
            </>
          )}
        </div>
      </div>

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

function RecordForm({ resource, row, onSaved }: { resource: Resource; row: Row | null; onSaved: (savedId?: string) => void }) {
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
          const opts = source.parse(env).rows.map((r) => ({ value: r.id as string, label: String(r[label] ?? r.title ?? r.id) }));
          setOptions((o) => ({ ...o, [f.name]: opts }));
          // a combobox shows the saved item's name, not its id
          if (f.type === "combobox") {
            setValues((cur) => {
              const hit = opts.find((x) => x.value === cur[f.name]);
              return hit ? { ...cur, [f.name]: hit.label } : cur;
            });
          }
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

  const buildBody = (values: Values): FormData | string => {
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
      // typed names become ids: reuse a matching item, or create it first
      const resolved: Values = { ...values };
      for (const f of resource.fields.filter((x) => x.type === "combobox")) {
        const typed = String(values[f.name] ?? "").trim();
        if (!typed) {
          resolved[f.name] = "";
          continue;
        }
        const known = (options[f.name] ?? []).find((o) => o.label.toLowerCase() === typed.toLowerCase() || o.value === typed);
        if (known) {
          resolved[f.name] = known.value;
          continue;
        }
        const source = resourceByKey(f.optionsFrom!);
        if (!source) throw new Error("Unknown category source");
        const made = await api<Record<string, unknown>>(source.endpoint, { method: "POST", body: JSON.stringify({ name: typed, slug: slugify(typed) }) });
        const d = (made.data ?? {}) as Record<string, unknown>;
        const item = typeof d.id === "string" ? d : Object.values(d).find((v) => v && typeof v === "object" && typeof (v as { id?: unknown }).id === "string");
        const id = (item as { id?: string } | undefined)?.id;
        if (!id) throw new Error("The category could not be created.");
        resolved[f.name] = id;
        setOptions((o) => ({ ...o, [f.name]: [...(o[f.name] ?? []), { value: id, label: typed }] }));
      }
      const env = await api<unknown>(isEdit ? `${resource.endpoint}/${row!.id}` : resource.endpoint, { method: isEdit ? "PATCH" : "POST", body: buildBody(resolved) });
      toast(isEdit ? "Changes saved" : `${resource.singular[0].toUpperCase()}${resource.singular.slice(1)} added`);
      // a new record: try to find its id in the response so it opens straight away
      const data = (env as { data?: Record<string, unknown> } | undefined)?.data;
      const created = data && (typeof data.id === "string" ? data : Object.values(data).find((v) => v && typeof v === "object" && typeof (v as { id?: unknown }).id === "string"));
      onSaved(isEdit ? undefined : ((created as { id?: string } | undefined)?.id ?? undefined));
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
    <form id="adm-record-form" className="adm-edit-form" onSubmit={submit} noValidate>
      <div className="adm-edit-body">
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
      </div>
      <div className="adm-edit-foot">
        <button type="submit" className="adm-btn primary" disabled={busy}>
          {busy ? "Saving…" : isEdit ? "Save changes" : `Add ${resource.singular}`}
        </button>
      </div>
    </form>
  );
}
