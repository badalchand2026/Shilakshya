import type { ReactNode } from "react";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Row = Record<string, any>;
export type Values = Record<string, unknown>;
export type Option = { value: string; label: string };

export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "select"
  | "combobox" // type a name; existing ones are suggested, a new name creates a new item in optionsFrom
  | "toggle"
  | "image"
  | "list" // list of short strings (chips)
  | "links" // fixed set of named links (social profiles)
  | "date"
  | "slug"
  | "richtext"
  | "color"
  | "url"
  | "multiselect"; // pick several items from another resource (blog tags)

export type Field = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  nullable?: boolean; // send null (instead of omitting) when emptied on edit
  help?: string;
  placeholder?: string;
  full?: boolean; // spans both columns
  options?: Option[];
  optionsFrom?: string; // key of another resource whose rows fill the options
  optionLabel?: string; // which property of those rows to show (default "name")
  slugFrom?: string; // slug fields follow this field until edited by hand
  file?: string; // multer field name for image fields ("image" | "logoImage")
  imageKey?: string; // property holding the current image URL on the row
  picker?: boolean; // url fields: also offer "Choose from library"
  min?: number;
  max?: number;
  rows?: number;
  linkKeys?: { key: string; label: string; placeholder: string }[];
  defaultValue?: unknown;
};

export type Column = { label: string; render: (row: Row) => ReactNode; width?: string };

export type ListResult = { rows: Row[]; total: number; pages: number; page: number };

export type Resource = {
  key: string; // url segment: /admin/<key>
  title: string; // sidebar + page heading
  singular: string;
  description: string;
  group: "content" | "blog" | "gallery" | "projects";
  endpoint: string; // e.g. "/services/admin"
  multipart?: boolean; // create / update with file uploads
  paged: "server" | "client";
  pageSize?: number;
  search?: boolean;
  filters?: { name: string; label: string; options: Option[] }[];
  parse: (data: unknown) => ListResult;
  columns: Column[];
  fields: Field[];
  titleOf: (row: Row) => string;
  status?: { mode: "endpoint" | "field"; key: string; on?: string; off?: string; label?: [string, string] };
  reorder?: boolean;
  canDelete?: boolean;
  deleteNote?: string;
};
