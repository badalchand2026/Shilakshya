"use client";

import { useEffect, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { ApiError, api, assetUrl } from "@/lib/api";
import { seoPages } from "@/lib/page-texts";
import { siteConfig } from "@/config/site";
import { useAdmin } from "../AdminProvider";
import { Spinner } from "../ui";
import { MediaPicker } from "./MediaLibrary";

type Site = { siteTitle: string; siteDescription: string; ogImage: string };
type Seo = Record<string, { title: string; description: string }>;

const Counter = ({ value, good }: { value: number; good: [number, number] }) => (
  <span className="adm-help" style={{ color: value > good[1] ? "var(--warn)" : undefined }}>
    {value} characters · best between {good[0]} and {good[1]}
  </span>
);

/** What search engines and social networks show for the site and for each page. */
export default function SiteSeo() {
  const { toast } = useAdmin();
  const [site, setSite] = useState<Site | null>(null);
  const [seo, setSeo] = useState<Seo>({});
  const [loaded, setLoaded] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [picking, setPicking] = useState(false);

  useEffect(() => {
    api<{ site: Partial<Site>; seo: Record<string, { title?: string; description?: string }> }>("/site/admin")
      .then(({ data }) => {
        const s = { siteTitle: data.site.siteTitle ?? "", siteDescription: data.site.siteDescription ?? "", ogImage: data.site.ogImage ?? "" };
        const p: Seo = {};
        seoPages.forEach((pg) => (p[pg.key] = { title: data.seo[pg.key]?.title ?? "", description: data.seo[pg.key]?.description ?? "" }));
        setSite(s);
        setSeo(p);
        setLoaded(JSON.stringify({ s, p }));
      })
      .catch((e) => setError(e instanceof ApiError ? e.message : "Unable to reach the server."));
  }, []);

  if (error) return <div className="adm-alert" role="alert">{error}</div>;
  if (!site) return <div style={{ padding: 40, textAlign: "center" }}><Spinner /></div>;

  const dirty = JSON.stringify({ s: site, p: seo }) !== loaded;

  const save = async () => {
    setSaving(true);
    try {
      await api("/site/admin/site", { method: "PUT", body: JSON.stringify(site) });
      await api("/site/admin/seo", { method: "PUT", body: JSON.stringify(seo) });
      setLoaded(JSON.stringify({ s: site, p: seo }));
      toast("Saved. Search engines pick up the change within a minute.");
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Unable to reach the server.", true);
    } finally {
      setSaving(false);
    }
  };

  const setPage = (key: string, field: "title" | "description", value: string) =>
    setSeo((cur) => ({ ...cur, [key]: { ...cur[key], [field]: value } }));

  return (
    <>
      <div className="adm-head">
        <div style={{ flex: 1, minWidth: 220 }}>
          <h2>Site &amp; SEO</h2>
          <p>The title, description and sharing picture that Google and social networks show. Empty boxes use the built-in text.</p>
        </div>
        <button type="button" className="adm-btn primary" onClick={save} disabled={saving || !dirty}>{saving ? "Saving…" : "Save changes"}</button>
      </div>

      <section className="adm-card adm-card-pad" style={{ display: "grid", gap: 16 }}>
        <b>The whole site</b>
        <div className="adm-field">
          <label htmlFor="seo-site-title">Site title</label>
          <input id="seo-site-title" className="adm-input" value={site.siteTitle} maxLength={120} placeholder={seoPages[0].title} onChange={(e) => setSite({ ...site, siteTitle: e.target.value })} />
          <span className="adm-help">Used for the home page and as the default everywhere else.</span>
        </div>
        <div className="adm-field">
          <label htmlFor="seo-site-desc">Site description</label>
          <textarea id="seo-site-desc" className="adm-textarea" rows={3} maxLength={300} value={site.siteDescription} placeholder={siteConfig.description} onChange={(e) => setSite({ ...site, siteDescription: e.target.value })} />
          <Counter value={site.siteDescription.length} good={[70, 160]} />
        </div>
        <div className="adm-field">
          <label>Sharing picture</label>
          <div className="adm-upload">
            {site.ogImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={assetUrl(site.ogImage)} alt="" />
            ) : (
              <span className="ph"><ImagePlus /></span>
            )}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button type="button" className="adm-btn" onClick={() => setPicking(true)}>Choose from library</button>
              {site.ogImage && <button type="button" className="adm-btn ghost" onClick={() => setSite({ ...site, ogImage: "" })}><X /> Remove</button>}
            </div>
          </div>
          <span className="adm-help">Shown when a page is shared on Facebook, WhatsApp or LinkedIn. About 1200 × 630 pixels works best.</span>
        </div>
      </section>

      <h3 style={{ marginTop: 26, marginBottom: 12, fontSize: 15, fontWeight: 650 }}>Each page</h3>
      <div style={{ display: "grid", gap: 14 }}>
        {seoPages.map((pg) => {
          const v = seo[pg.key] ?? { title: "", description: "" };
          const title = v.title || pg.title;
          const desc = v.description || pg.description;
          return (
            <section key={pg.key} className="adm-card adm-card-pad">
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
                <b>{pg.label}</b>
                <code style={{ color: "var(--muted)" }}>{pg.path}</code>
              </div>
              <div className="adm-form">
                <div className="adm-field full">
                  <label htmlFor={`seo-${pg.key}-t`}>Title</label>
                  <input id={`seo-${pg.key}-t`} className="adm-input" maxLength={120} value={v.title} placeholder={pg.title} onChange={(e) => setPage(pg.key, "title", e.target.value)} />
                  <Counter value={(v.title || pg.title).length} good={[30, 60]} />
                </div>
                <div className="adm-field full">
                  <label htmlFor={`seo-${pg.key}-d`}>Description</label>
                  <textarea id={`seo-${pg.key}-d`} className="adm-textarea" rows={2} maxLength={300} value={v.description} placeholder={pg.description} onChange={(e) => setPage(pg.key, "description", e.target.value)} />
                  <Counter value={(v.description || pg.description).length} good={[70, 160]} />
                </div>
              </div>
              <div className="adm-serp" aria-label="How it looks in Google">
                <span className="url">{siteConfig.url.replace(/^https?:\/\//, "")}{pg.path === "/" ? "" : pg.path}</span>
                <span className="title">{title}</span>
                <span className="desc">{desc.length > 160 ? `${desc.slice(0, 157)}…` : desc}</span>
              </div>
            </section>
          );
        })}
      </div>

      {picking && (
        <MediaPicker
          onClose={() => setPicking(false)}
          onPick={(url) => {
            setSite({ ...site, ogImage: url });
            setPicking(false);
          }}
        />
      )}

      {dirty && (
        <div className="adm-savebar" role="region" aria-label="Unsaved changes">
          <span>You have unsaved changes</span>
          <span style={{ flex: 1 }} />
          <button type="button" className="adm-btn primary" onClick={save} disabled={saving}>{saving ? "Saving…" : "Save changes"}</button>
        </div>
      )}
    </>
  );
}
