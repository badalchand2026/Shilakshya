"use client";

import { useEffect, useMemo, useState } from "react";
import { RotateCcw, Search } from "lucide-react";
import { ApiError, api } from "@/lib/api";
import { pageTextDefaults, pageTexts } from "@/lib/page-texts";
import { useAdmin } from "../AdminProvider";
import { Badge, Spinner } from "../ui";

/** The wording of the public pages (headings, introductions, button text). Change it here and the website updates within a minute. */
export default function PageText() {
  const { toast } = useAdmin();
  const [saved, setSaved] = useState<Record<string, string> | null>(null);
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [query, setQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ texts: Record<string, string> }>("/site/admin")
      .then((env) => setSaved(env.data.texts ?? {}))
      .catch((e) => setError(e instanceof ApiError ? e.message : "Unable to reach the server."));
  }, []);

  const current = (key: string) => edits[key] ?? saved?.[key] ?? pageTextDefaults[key];
  const live = (key: string) => saved?.[key] ?? pageTextDefaults[key];
  const dirtyKeys = useMemo(() => Object.keys(edits).filter((k) => edits[k] !== live(k)), [edits, saved]); // eslint-disable-line react-hooks/exhaustive-deps

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const map = new Map<string, typeof pageTexts>();
    pageTexts
      .filter((t) => !q || t.label.toLowerCase().includes(q) || t.page.toLowerCase().includes(q) || current(t.key).toLowerCase().includes(q))
      .forEach((t) => map.set(t.page, [...(map.get(t.page) ?? []), t]));
    return [...map.entries()];
  }, [query, edits, saved]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = async () => {
    setSaving(true);
    try {
      // only wording that differs from the built-in text is stored
      const texts: Record<string, string> = {};
      pageTexts.forEach((t) => {
        const v = current(t.key).trim();
        if (v && v !== t.default.trim()) texts[t.key] = v;
      });
      const env = await api<{ texts: Record<string, string> }>("/site/admin/texts", { method: "PUT", body: JSON.stringify(texts) });
      setSaved(env.data.texts);
      setEdits({});
      toast("Page text saved. The website updates within a minute.");
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Unable to reach the server.", true);
    } finally {
      setSaving(false);
    }
  };

  if (error) return <div className="adm-alert" role="alert">{error}</div>;
  if (!saved) return <div style={{ padding: 40, textAlign: "center" }}><Spinner /></div>;

  return (
    <>
      <div className="adm-head">
        <div style={{ flex: 1, minWidth: 220 }}>
          <h2>Page text</h2>
          <p>Change the headings and introductions shown on the public pages. Anything you leave alone keeps its original wording.</p>
        </div>
      </div>

      <div className="adm-bar">
        <div className="adm-search">
          <Search aria-hidden />
          <input className="adm-input" type="search" placeholder="Find some text…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Find some text" />
        </div>
        <span style={{ color: "var(--muted)", fontSize: 13 }}>{Object.keys(saved).length} edited</span>
      </div>

      <div style={{ display: "grid", gap: 18, paddingBottom: dirtyKeys.length ? 80 : 0 }}>
        {groups.length === 0 && <div className="adm-card adm-card-pad" style={{ color: "var(--muted)" }}>No text matches “{query}”.</div>}
        {groups.map(([page, items]) => (
          <section key={page} className="adm-card">
            <div className="adm-sec-h">{page}</div>
            <div style={{ padding: "6px 18px 18px", display: "grid", gap: 16 }}>
              {items.map((t) => {
                const value = current(t.key);
                const changed = value.trim() !== t.default.trim();
                return (
                  <div key={t.key} className="adm-field" style={{ paddingTop: 12 }}>
                    <label htmlFor={`pt-${t.key}`} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      {t.label} {changed ? <Badge tone="gold">Edited</Badge> : <Badge>Original</Badge>}
                      {changed && (
                        <button type="button" className="adm-btn ghost sm" style={{ marginLeft: "auto" }} onClick={() => setEdits((e) => ({ ...e, [t.key]: t.default }))}>
                          <RotateCcw /> Use original
                        </button>
                      )}
                    </label>
                    {t.multiline ? (
                      <textarea id={`pt-${t.key}`} className="adm-textarea" rows={t.default.length > 140 ? 4 : 2} maxLength={3000} value={value} onChange={(e) => setEdits((cur) => ({ ...cur, [t.key]: e.target.value }))} />
                    ) : (
                      <input id={`pt-${t.key}`} className="adm-input" maxLength={3000} value={value} onChange={(e) => setEdits((cur) => ({ ...cur, [t.key]: e.target.value }))} />
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {dirtyKeys.length > 0 && (
        <div className="adm-savebar" role="region" aria-label="Unsaved changes">
          <span>{dirtyKeys.length} unsaved change{dirtyKeys.length === 1 ? "" : "s"}</span>
          <span style={{ flex: 1 }} />
          <button type="button" className="adm-btn" onClick={() => setEdits({})} disabled={saving}>Discard</button>
          <button type="button" className="adm-btn primary" onClick={save} disabled={saving}>{saving ? "Saving…" : "Save changes"}</button>
        </div>
      )}
    </>
  );
}
