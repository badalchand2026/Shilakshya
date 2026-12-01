"use client";

import { useEffect, useMemo, useState } from "react";
import { ImagePlus } from "lucide-react";
import { assetUrl } from "@/lib/api";
import type { Field, Option } from "@/lib/admin/types";
import { MediaPicker } from "./pages/MediaLibrary";
import RichTextEditor from "./RichTextEditor";

type Props = {
  field: Field;
  value: unknown;
  onChange: (value: unknown) => void;
  error?: string;
  options?: Option[];
  file?: File | null;
  onFile?: (file: File | null) => void;
  existingImage?: string | null;
};

/** One form control, chosen by the field type from the resource configuration. */
export default function FieldInput({ field, value, onChange, error, options, file, onFile, existingImage }: Props) {
  const id = `adm-f-${field.name}`;
  const [picking, setPicking] = useState<null | ((url: string, alt: string) => void)>(null);
  const common = { id, "aria-invalid": Boolean(error) || undefined, "aria-describedby": error ? `${id}-err` : undefined };

  let control: React.ReactNode;
  switch (field.type) {
    case "textarea":
      control = (
        <textarea {...common} className="adm-textarea" rows={field.rows ?? 4} placeholder={field.placeholder} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />
      );
      break;
    case "number":
      control = (
        <input {...common} className="adm-input" type="number" min={field.min} max={field.max} step={1} placeholder={field.placeholder} value={value === undefined || value === null ? "" : String(value)} onChange={(e) => onChange(e.target.value)} />
      );
      break;
    case "date":
      control = <input {...common} className="adm-input" type="date" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />;
      break;
    case "color":
      control = (
        <div style={{ display: "flex", gap: 8 }}>
          <input type="color" aria-label={field.label} value={/^#[0-9a-f]{6}$/i.test(String(value)) ? String(value) : "#041e42"} onChange={(e) => onChange(e.target.value)} style={{ width: 44, height: 36, padding: 2, border: "1px solid var(--line-strong)", borderRadius: 8, background: "var(--field)" }} />
          <input {...common} className="adm-input" placeholder="#041e42" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />
        </div>
      );
      break;
    case "select":
      control = (
        <select {...common} className="adm-select" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)}>
          {!field.required && <option value="">— None —</option>}
          {field.required && !value && <option value="">Select…</option>}
          {(options ?? field.options ?? []).map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
      break;
    case "combobox":
      control = (
        <>
          <input {...common} className="adm-input" type="text" list={`${id}-list`} autoComplete="off" placeholder={field.placeholder ?? "Type a name, or pick one"} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />
          <datalist id={`${id}-list`}>
            {(options ?? []).map((o) => (
              <option key={o.value} value={o.label} />
            ))}
          </datalist>
        </>
      );
      break;
    case "toggle":
      return (
        <div className="adm-field">
          <label className="adm-toggle">
            <button type="button" role="switch" aria-checked={Boolean(value)} aria-label={field.label} className="adm-switch" onClick={() => onChange(!value)} />
            {field.label}
          </label>
          {field.help && <span className="adm-help">{field.help}</span>}
        </div>
      );
    case "image":
      control = <ImageInput field={field} file={file} onFile={onFile} existing={existingImage} inputId={id} />;
      break;
    case "list":
      control = <ChipsInput id={id} value={Array.isArray(value) ? (value as string[]) : []} onChange={onChange} placeholder={field.placeholder} />;
      break;
    case "links":
      control = (
        <div style={{ display: "grid", gap: 8 }}>
          {(field.linkKeys ?? []).map((k) => (
            <input
              key={k.key}
              className="adm-input"
              aria-label={k.label}
              placeholder={`${k.label}: ${k.placeholder}`}
              value={String((value as Record<string, string> | undefined)?.[k.key] ?? "")}
              onChange={(e) => onChange({ ...((value as Record<string, string>) ?? {}), [k.key]: e.target.value })}
            />
          ))}
        </div>
      );
      break;
    case "richtext":
      control = <RichTextEditor value={value} onChange={onChange} onRequestImage={(insert) => setPicking(() => insert)} />;
      break;
    case "multiselect": {
      const selected = new Set(Array.isArray(value) ? (value as string[]) : []);
      const list = options ?? [];
      control = list.length ? (
        <div className="adm-chips" role="group" aria-label={field.label} style={{ gap: 8, padding: 10 }}>
          {list.map((o) => (
            <label key={o.value} style={{ display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={selected.has(o.value)}
                onChange={(e) => {
                  const next = new Set(selected);
                  if (e.target.checked) next.add(o.value);
                  else next.delete(o.value);
                  onChange([...next]);
                }}
              />
              {o.label}
            </label>
          ))}
        </div>
      ) : (
        <span className="adm-help">Nothing to choose from yet.</span>
      );
      break;
    }
    case "url":
      control = (
        <div style={{ display: "flex", gap: 8 }}>
          <input {...common} className="adm-input" type="url" inputMode="url" placeholder={field.placeholder ?? "https://"} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />
          {field.picker && (
            <button type="button" className="adm-btn" onClick={() => setPicking(() => (url: string) => onChange(url))}>
              Choose from library
            </button>
          )}
        </div>
      );
      break;
    default:
      control = <input {...common} className="adm-input" type="text" placeholder={field.placeholder} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />;
  }

  return (
    <div className="adm-field">
      {picking && (
        <MediaPicker
          onClose={() => setPicking(null)}
          onPick={(url, alt) => {
            picking(url, alt);
            setPicking(null);
          }}
        />
      )}
      <label htmlFor={id}>
        {field.label} {field.required && <span className="req">*</span>}
      </label>
      {control}
      {field.help && !error && <span className="adm-help">{field.help}</span>}
      {error && (
        <span id={`${id}-err`} className="adm-err" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

function ImageInput({ field, file, onFile, existing, inputId }: { field: Field; file?: File | null; onFile?: (f: File | null) => void; existing?: string | null; inputId: string }) {
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);
  const src = preview ?? (existing ? assetUrl(existing) : null);

  return (
    <div className="adm-upload">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" />
      ) : (
        <span className="ph">
          <ImagePlus />
        </span>
      )}
      <div style={{ display: "grid", gap: 6, minWidth: 0 }}>
        <input
          id={inputId}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            const picked = e.target.files?.[0] ?? null;
            if (picked && picked.size > 5 * 1024 * 1024) {
              window.alert("The image is larger than 5 MB. Please choose a smaller one.");
              e.target.value = "";
              return;
            }
            onFile?.(picked);
          }}
        />
        <span className="adm-help">
          {file ? `New image: ${file.name}` : existing ? "Current image. Choose a file to replace it." : field.required ? "Required." : "Optional."} JPG, PNG or WebP, up to 5 MB.
        </span>
      </div>
    </div>
  );
}

function ChipsInput({ id, value, onChange, placeholder }: { id: string; value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const parts = draft.split(",").map((s) => s.trim()).filter(Boolean);
    if (parts.length) onChange([...value, ...parts.filter((p) => !value.includes(p))]);
    setDraft("");
  };
  return (
    <div className="adm-chips">
      {value.map((item) => (
        <span key={item} className="adm-chip">
          {item}
          <button type="button" aria-label={`Remove ${item}`} onClick={() => onChange(value.filter((v) => v !== item))}>
            ×
          </button>
        </span>
      ))}
      <input
        id={id}
        value={draft}
        placeholder={value.length ? "" : (placeholder ?? "Type and press Enter")}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            add();
          } else if (e.key === "Backspace" && !draft && value.length) onChange(value.slice(0, -1));
        }}
        onBlur={add}
      />
    </div>
  );
}
