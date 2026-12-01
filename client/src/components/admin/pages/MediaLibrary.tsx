"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Copy, Pencil, Search, Trash2, Upload } from "lucide-react";
import { ApiError, api, assetUrl } from "@/lib/api";
import { useAdmin } from "../AdminProvider";
import { ConfirmDialog, Empty, Modal, Pager, Spinner } from "../ui";

export type MediaItem = { id: string; filename: string; url: string; originalName: string; mimeType: string; sizeBytes: number; alt: string | null; createdAt: string };

const errorText = (e: unknown) => (e instanceof ApiError ? e.message : "Unable to reach the server. Please try again.");
const ENDPOINT = "/media-library/admin";
const kb = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

/** Loads, searches, pages and uploads images; shared by the library page and the picker used in forms. */
function useLibrary(pageSize: number) {
  const { toast } = useAdmin();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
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
      const q = new URLSearchParams({ page: String(page), limit: String(pageSize) });
      if (debounced) q.set("search", debounced);
      const { data } = await api<{ items: MediaItem[]; pagination: { total: number; totalPages: number } }>(`${ENDPOINT}?${q}`);
      if (id !== loadId.current) return;
      setItems(data.items);
      setTotal(data.pagination.total);
      setPages(data.pagination.totalPages || 1);
    } catch (e) {
      if (id === loadId.current) setError(errorText(e));
    } finally {
      if (id === loadId.current) setLoading(false);
    }
  }, [page, debounced, pageSize]);

  useEffect(() => {
    void load();
  }, [load]);

  const upload = async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (list.length === 0) return;
    const bad = list.find((f) => !/^image\/(jpeg|png|webp)$/.test(f.type) || f.size > 5 * 1024 * 1024);
    if (bad) return toast(`“${bad.name}” is not a JPG, PNG or WebP image under 5 MB.`, true);
    if (list.length > 10) return toast("You can upload up to 10 images at a time.", true);
    const fd = new FormData();
    list.forEach((f) => fd.append("files", f));
    setUploading(true);
    try {
      await api(ENDPOINT, { method: "POST", body: fd });
      toast(list.length === 1 ? "Image uploaded" : `${list.length} images uploaded`);
      setPage(1);
      setSearch("");
      await load();
    } catch (e) {
      toast(errorText(e), true);
    } finally {
      setUploading(false);
    }
  };

  return { items, total, pages, page, setPage, search, setSearch, loading, error, uploading, upload, load };
}

function UploadButton({ onFiles, busy }: { onFiles: (files: FileList) => void; busy: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={input}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp"
        hidden
        onChange={(e) => {
          if (e.target.files) onFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <button type="button" className="adm-btn primary" disabled={busy} onClick={() => input.current?.click()}>
        <Upload /> {busy ? "Uploading…" : "Upload images"}
      </button>
    </>
  );
}

function Grid({ items, onOpen, selectable }: { items: MediaItem[]; onOpen: (item: MediaItem) => void; selectable?: boolean }) {
  return (
    <div className="adm-media-grid">
      {items.map((item) => (
        <button key={item.id} type="button" className="adm-media-item" onClick={() => onOpen(item)} aria-label={`${selectable ? "Use" : "Open"} ${item.originalName}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={assetUrl(item.url)} alt={item.alt ?? ""} loading="lazy" />
          <span>{item.originalName}</span>
        </button>
      ))}
    </div>
  );
}

/** The library page: upload, browse, copy an address, describe or delete images. */
export default function MediaLibrary() {
  const { toast } = useAdmin();
  const lib = useLibrary(24);
  const [open, setOpen] = useState<MediaItem | null>(null);
  const [alt, setAlt] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [dragging, setDragging] = useState(false);

  const show = (item: MediaItem) => {
    setOpen(item);
    setAlt(item.alt ?? "");
  };

  const saveAlt = async () => {
    if (!open) return;
    setSaving(true);
    try {
      await api(`${ENDPOINT}/${open.id}`, { method: "PATCH", body: JSON.stringify({ alt: alt.trim() || null }) });
      toast("Description saved");
      setOpen(null);
      void lib.load();
    } catch (e) {
      toast(errorText(e), true);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!open) return;
    setSaving(true);
    try {
      await api(`${ENDPOINT}/${open.id}`, { method: "DELETE" });
      toast("Image deleted");
      setConfirmDelete(false);
      setOpen(null);
      void lib.load();
    } catch (e) {
      toast(errorText(e), true);
    } finally {
      setSaving(false);
    }
  };

  const copy = async (item: MediaItem) => {
    try {
      await navigator.clipboard.writeText(assetUrl(item.url));
      toast("Address copied");
    } catch {
      toast("Could not copy. Select the address and copy it by hand.", true);
    }
  };

  return (
    <>
      <div className="adm-head">
        <div style={{ flex: 1, minWidth: 220 }}>
          <h2>Media library</h2>
          <p>All your images in one place. Copy an address to use an image in a blog post or anywhere else.</p>
        </div>
        <UploadButton onFiles={lib.upload} busy={lib.uploading} />
      </div>

      <div className="adm-bar">
        <div className="adm-search">
          <Search aria-hidden />
          <input className="adm-input" type="search" placeholder="Search images…" value={lib.search} onChange={(e) => lib.setSearch(e.target.value)} aria-label="Search images" />
        </div>
        {lib.loading && <Spinner />}
      </div>

      <div
        className="adm-card"
        style={dragging ? { borderColor: "var(--brand)", boxShadow: "var(--ring)" } : undefined}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void lib.upload(e.dataTransfer.files);
        }}
      >
        {lib.error ? (
          <div style={{ padding: 20 }}><div className="adm-alert" role="alert">{lib.error}</div></div>
        ) : lib.items.length === 0 && !lib.loading ? (
          <Empty title={lib.search ? "No images match" : "No images yet"}>{lib.search ? "Try different words." : "Upload images with the button above, or drop them here."}</Empty>
        ) : (
          <div style={{ padding: 16 }}>
            <Grid items={lib.items} onOpen={show} />
          </div>
        )}
        {!lib.error && lib.total > 0 && <Pager page={lib.page} pages={lib.pages} total={lib.total} label={lib.total === 1 ? "image" : "images"} onPage={lib.setPage} />}
      </div>

      {open && (
        <Modal
          title={open.originalName}
          onClose={() => setOpen(null)}
          footer={
            <>
              <button type="button" className="adm-btn danger" style={{ marginRight: "auto" }} onClick={() => setConfirmDelete(true)}>
                <Trash2 /> Delete
              </button>
              <button type="button" className="adm-btn" onClick={() => setOpen(null)}>Close</button>
              <button type="button" className="adm-btn primary" onClick={saveAlt} disabled={saving}>{saving ? "Saving…" : "Save description"}</button>
            </>
          }
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={assetUrl(open.url)} alt={open.alt ?? ""} style={{ maxWidth: "100%", maxHeight: 320, borderRadius: 8, display: "block", margin: "0 auto 16px" }} />
          <div className="adm-field" style={{ marginBottom: 14 }}>
            <label htmlFor="media-url">Address</label>
            <div style={{ display: "flex", gap: 8 }}>
              <input id="media-url" className="adm-input" readOnly value={assetUrl(open.url)} onFocus={(e) => e.currentTarget.select()} />
              <button type="button" className="adm-btn" onClick={() => copy(open)}><Copy /> Copy</button>
            </div>
          </div>
          <div className="adm-field">
            <label htmlFor="media-alt"><Pencil style={{ width: 13, height: 13, verticalAlign: -2 }} /> Description (for accessibility and search engines)</label>
            <input id="media-alt" className="adm-input" value={alt} onChange={(e) => setAlt(e.target.value)} maxLength={255} placeholder="What is in the picture?" />
            <span className="adm-help">{kb(open.sizeBytes)} · {open.mimeType.replace("image/", "").toUpperCase()}</span>
          </div>
        </Modal>
      )}
      {open && confirmDelete && (
        <ConfirmDialog
          title="Delete image?"
          busy={saving}
          onClose={() => setConfirmDelete(false)}
          onConfirm={remove}
          message={<>This removes <b>{open.originalName}</b> for good. Pages that still use its address will show a broken picture.</>}
        />
      )}
    </>
  );
}

/** A dialog that lets you pick an image from the library (or upload a new one) and returns its full address. */
export function MediaPicker({ onPick, onClose }: { onPick: (url: string, alt: string) => void; onClose: () => void }) {
  const lib = useLibrary(18);
  return (
    <Modal
      title="Choose an image"
      size="wide"
      onClose={onClose}
      footer={<button type="button" className="adm-btn" onClick={onClose}>Cancel</button>}
    >
      <div className="adm-bar">
        <div className="adm-search">
          <Search aria-hidden />
          <input className="adm-input" type="search" placeholder="Search images…" value={lib.search} onChange={(e) => lib.setSearch(e.target.value)} aria-label="Search images" />
        </div>
        <UploadButton onFiles={lib.upload} busy={lib.uploading} />
        {lib.loading && <Spinner />}
      </div>
      {lib.error ? (
        <div className="adm-alert" role="alert">{lib.error}</div>
      ) : lib.items.length === 0 && !lib.loading ? (
        <Empty title="No images yet">Upload one with the button above.</Empty>
      ) : (
        <Grid items={lib.items} selectable onOpen={(item) => onPick(assetUrl(item.url), item.alt ?? "")} />
      )}
      {!lib.error && lib.total > 0 && <Pager page={lib.page} pages={lib.pages} total={lib.total} label={lib.total === 1 ? "image" : "images"} onPage={lib.setPage} />}
    </Modal>
  );
}
