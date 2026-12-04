import { Badge, formatDay } from "@/components/admin/ui";
import { assetUrl } from "@/lib/api";
import type { Column, Field, ListResult, Resource, Row } from "./types";

/* ---------- helpers ---------- */
const first = (...values: unknown[]) => values.find((v) => typeof v === "number") as number | undefined;

/** The API answers in a few slightly different shapes; this reads rows, total and paging from any of them. */
const parseList =
  (key: string) =>
  (envelope: unknown): ListResult => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const env = (envelope ?? {}) as any;
    const data = env.data ?? {};
    const rows: Row[] = Array.isArray(data) ? data : (data[key] ?? []);
    const p = env.pagination ?? data.pagination ?? {};
    const total =
      first(p.totalBlogs, p.totalItems, p.total, p.totalUsers, p.totalInquiries, data.totalCategories, data.totalTags, data.totalProjects, data.total) ?? rows.length;
    return { rows, total, pages: p.totalPages ?? 1, page: p.currentPage ?? p.page ?? 1 };
  };

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const thumb = (url?: string | null, label = "") =>
  url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="thumb" src={assetUrl(url)} alt={label} loading="lazy" />
  ) : (
    <span className="thumb" />
  );

const cell = (title: string, sub?: string | null) => (
  <>
    <span className="t">{title || "—"}</span>
    {sub ? <span className="s">{sub}</span> : null}
  </>
);

const published = (row: Row) => (row.isPublished ? <Badge tone="ok">Published</Badge> : <Badge>Hidden</Badge>);
const order = (row: Row) => <span style={{ color: "var(--muted)" }}>{row.sortOrder ?? row.position ?? 0}</span>;

const publishedFilter = [{ name: "isPublished", label: "All visibility", options: [{ value: "true", label: "Published" }, { value: "false", label: "Hidden" }] }];

/* ---------- reusable field sets ---------- */
const nameSlugDescription: Field[] = [
  { name: "name", label: "Name", type: "text", required: true },
  { name: "slug", label: "Slug", type: "slug", slugFrom: "name", required: true, help: "Lowercase letters, numbers and hyphens. Used in the page address." },
  { name: "description", label: "Description", type: "textarea", full: true, rows: 3, nullable: true },
];
const categoryColumns: Column[] = [
  { label: "Name", render: (r) => cell(r.name, r.description) },
  { label: "Slug", render: (r) => <code>{r.slug}</code> },
  { label: "Items", render: (r) => r._count?.projects ?? r._count?.galleryItems ?? r._count?.blogs ?? "—" },
];
const sortOrderField: Field = { name: "sortOrder", label: "Display order", type: "number", min: 0, defaultValue: 0, help: "Smaller numbers appear first." };
const publishedField = (defaultValue = false): Field => ({ name: "isPublished", label: "Published on the website", type: "toggle", defaultValue });

/* ---------- the resources ---------- */
export const resources: Resource[] = [
  {
    key: "services",
    title: "Services",
    singular: "service",
    description: "The services shown on the home page and the Services page.",
    group: "content",
    endpoint: "/servicess/admin",
    multipart: true,
    paged: "server",
    pageSize: 100,
    search: true,
    filters: publishedFilter,
    parse: parseList("services"),
    titleOf: (r) => r.title,
    status: { mode: "endpoint", key: "isPublished" },
    reorder: true,
    canDelete: true,
    columns: [
      { label: "", width: "64px", render: (r) => thumb(r.imageUrl, r.imageAlt) },
      { label: "Service", render: (r) => cell(r.title, r.shortDescription) },
      { label: "Category", render: (r) => r.category },
      { label: "Status", render: published },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, full: true },
      { name: "shortDescription", label: "Short description", type: "textarea", required: true, rows: 2, full: true, help: "One line shown on the service card (up to 500 characters)." },
      { name: "description", label: "Description", type: "textarea", required: true, rows: 6, full: true },
      { name: "category", label: "Category", type: "text", required: true, placeholder: "Planning & Design", help: "Services with the same category are grouped under one filter button." },
      { name: "benefits", label: "Benefits", type: "list", required: true, full: true, placeholder: "Type a benefit and press Enter", help: "At least one." },
      { name: "image", label: "Image", type: "image", file: "image", imageKey: "imageUrl", required: true, full: true },
      sortOrderField,
      { name: "imageAlt", label: "Image description (for accessibility)", type: "text", nullable: true, full: true },
      publishedField(),
    ],
  },
  {
    key: "why-choose-us",
    title: "Why choose us",
    singular: "point",
    description: "The points in the “Why Choose Us” section.",
    group: "content",
    endpoint: "/why-choose-us/admin",
    paged: "server",
    pageSize: 100,
    search: true,
    filters: publishedFilter,
    parse: parseList("items"),
    titleOf: (r) => r.title,
    status: { mode: "endpoint", key: "isPublished" },
    reorder: true,
    canDelete: true,
    columns: [
      { label: "Point", render: (r) => cell(r.title, r.description) },
      { label: "Icon", render: (r) => <code>{r.icon}</code> },
      { label: "Colour", render: (r) => <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}><i style={{ width: 14, height: 14, borderRadius: 4, background: r.color, border: "1px solid var(--line)" }} />{r.color}</span> },
      { label: "Status", render: published },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, full: true },
      { name: "icon", label: "Icon name", type: "text", required: true, placeholder: "shield-check", help: "A lucide icon name in kebab-case (for example award, users, drafting-compass)." },
      { name: "color", label: "Icon colour", type: "color", required: true, defaultValue: "#041e42" },
      { name: "description", label: "Description", type: "textarea", required: true, full: true, rows: 3 },
      { name: "features", label: "Feature list", type: "list", required: true, full: true, placeholder: "Type a feature and press Enter" },
      sortOrderField,
      publishedField(),
    ],
  },
  {
    key: "process-steps",
    title: "Process steps",
    singular: "step",
    description: "The steps of how a project works with Shilakshya.",
    group: "content",
    endpoint: "/process-steps/admin",
    paged: "server",
    pageSize: 100,
    search: true,
    filters: publishedFilter,
    parse: parseList("processSteps"),
    titleOf: (r) => r.title,
    status: { mode: "endpoint", key: "isPublished" },
    reorder: true,
    canDelete: true,
    columns: [
      { label: "#", width: "52px", render: (r) => <b>{r.position}</b> },
      { label: "Step", render: (r) => cell(r.title, r.description) },
      { label: "Status", render: published },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, full: true },
      { name: "description", label: "Description", type: "textarea", required: true, full: true, rows: 4 },
      { name: "position", label: "Position", type: "number", min: 0, defaultValue: 0, help: "Use the arrows in the list to reorder." },
      publishedField(),
    ],
  },
  {
    key: "statistics",
    title: "Statistics",
    singular: "statistic",
    description: "The big numbers, such as “50+ Successful Projects”.",
    group: "content",
    endpoint: "/statistics/admin",
    paged: "server",
    pageSize: 100,
    search: true,
    filters: publishedFilter,
    parse: parseList("statistics"),
    titleOf: (r) => `${r.value} ${r.label}`,
    status: { mode: "endpoint", key: "isPublished" },
    reorder: true,
    canDelete: true,
    columns: [
      { label: "Number", width: "120px", render: (r) => <b style={{ fontSize: 18 }}>{r.value}</b> },
      { label: "Label", render: (r) => r.label },
      { label: "Status", render: published },
    ],
    fields: [
      { name: "value", label: "Number", type: "text", required: true, placeholder: "50+", help: "Text is fine: 50+, 98%, 10k." },
      { name: "label", label: "Label", type: "text", required: true, placeholder: "Successful Projects" },
      sortOrderField,
      publishedField(),
    ],
  },
  {
    key: "team-members",
    title: "Team members",
    singular: "team member",
    description: "People shown on the About Us page.",
    group: "content",
    endpoint: "/team-members/admin",
    multipart: true,
    paged: "server",
    pageSize: 20,
    search: true,
    filters: publishedFilter,
    parse: parseList("items"),
    titleOf: (r) => r.name,
    status: { mode: "endpoint", key: "isPublished" },
    canDelete: true,
    columns: [
      { label: "", width: "64px", render: (r) => thumb(r.imageUrl, r.imageAlt) },
      { label: "Person", render: (r) => cell(r.name, r.position) },
      { label: "Order", render: order },
      { label: "Status", render: published },
    ],
    fields: [
      { name: "name", label: "Full name", type: "text", required: true },
      { name: "position", label: "Position", type: "text", required: true, placeholder: "Co-Founder" },
      { name: "bio", label: "Biography", type: "textarea", required: true, rows: 6, full: true, help: "At least 10 characters." },
      { name: "skills", label: "Skills", type: "list", full: true },
      { name: "education", label: "Education", type: "text", nullable: true, full: true },
      {
        name: "socialLinks",
        label: "Social links",
        type: "links",
        full: true,
        help: "Full web addresses. Leave blank to hide a button.",
        linkKeys: [
          { key: "linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/in/…" },
          { key: "facebook", label: "Facebook", placeholder: "https://facebook.com/…" },
          { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/…" },
          { key: "twitter", label: "Twitter", placeholder: "https://twitter.com/…" },
          { key: "email", label: "Email", placeholder: "mailto:name@shilakshya.com.np" },
        ],
      },
      { name: "image", label: "Photo", type: "image", file: "image", imageKey: "imageUrl", required: true, full: true },
      { name: "imageAlt", label: "Photo description (for accessibility)", type: "text", nullable: true, full: true },
      sortOrderField,
      publishedField(true),
    ],
  },
  {
    key: "testimonials",
    title: "Testimonials",
    singular: "testimonial",
    description: "Client reviews shown on the home page.",
    group: "content",
    endpoint: "/testimonials/admin",
    multipart: true,
    paged: "server",
    pageSize: 20,
    search: true,
    filters: publishedFilter,
    parse: parseList("testimonials"),
    titleOf: (r) => r.name,
    status: { mode: "endpoint", key: "isPublished" },
    canDelete: true,
    columns: [
      { label: "", width: "64px", render: (r) => thumb(r.logoImageUrl, r.logoImageAlt) },
      { label: "Client", render: (r) => cell(r.name, r.role) },
      { label: "Rating", render: (r) => "★".repeat(r.rating) + "☆".repeat(5 - r.rating) },
      { label: "Status", render: published },
    ],
    fields: [
      { name: "name", label: "Client / company name", type: "text", required: true },
      { name: "role", label: "Role", type: "text", required: true, placeholder: "Restaurant Chain" },
      { name: "content", label: "Review", type: "textarea", required: true, rows: 5, full: true },
      { name: "rating", label: "Rating (1–5)", type: "number", required: true, min: 1, max: 5, defaultValue: 5 },
      sortOrderField,
      { name: "logoImage", label: "Company logo", type: "image", file: "logoImage", imageKey: "logoImageUrl", required: true, full: true },
      { name: "logoImageAlt", label: "Logo description", type: "text", nullable: true, full: true },
      { name: "image", label: "Client photo", type: "image", file: "image", imageKey: "imageUrl", required: true, full: true },
      { name: "imageAlt", label: "Photo description", type: "text", nullable: true, full: true },
      publishedField(),
    ],
  },
  {
    key: "media-coverage",
    title: "Media coverage",
    singular: "story",
    description: "News stories about Shilakshya. The first one is featured.",
    group: "content",
    endpoint: "/media-coverage/admin",
    multipart: true,
    paged: "server",
    pageSize: 20,
    search: true,
    filters: publishedFilter,
    parse: parseList("items"),
    titleOf: (r) => r.headline,
    status: { mode: "endpoint", key: "isPublished" },
    canDelete: true,
    columns: [
      { label: "", width: "64px", render: (r) => thumb(r.imageUrl, r.imageAlt) },
      { label: "Story", render: (r) => cell(r.headline, r.name) },
      { label: "Order", render: order },
      { label: "Status", render: published },
    ],
    fields: [
      { name: "name", label: "Publisher", type: "text", required: true, placeholder: "Ekantipur" },
      { name: "url", label: "Article address", type: "url", required: true, full: true },
      { name: "headline", label: "Headline", type: "text", required: true, full: true },
      { name: "excerpt", label: "Excerpt", type: "textarea", required: true, rows: 4, full: true },
      { name: "image", label: "Photo", type: "image", file: "image", imageKey: "imageUrl", required: true, full: true },
      { name: "imageAlt", label: "Photo description", type: "text", full: true },
      sortOrderField,
      publishedField(),
    ],
  },
  {
    key: "project-categories",
    title: "Project categories",
    singular: "category",
    description: "Groups for the projects on the website.",
    group: "projects",
    endpoint: "/project-categories/admin",
    paged: "client",
    pageSize: 20,
    search: true,
    parse: parseList("categories"),
    titleOf: (r) => r.name,
    canDelete: true,
    deleteNote: "A category that still has projects cannot be deleted.",
    columns: categoryColumns,
    fields: nameSlugDescription,
  },
  {
    key: "projects",
    title: "Projects",
    singular: "project",
    description: "Finished projects shown in “Our Latest Projects”.",
    group: "projects",
    endpoint: "/projects/admin",
    multipart: true,
    paged: "client",
    pageSize: 100,
    reorder: true,
    search: true,
    filters: publishedFilter,
    parse: parseList("projects"),
    titleOf: (r) => r.title,
    status: { mode: "field", key: "isPublished" },
    canDelete: true,
    columns: [
      { label: "", width: "64px", render: (r) => thumb(r.imageUrl, r.imageAlt) },
      { label: "Project", render: (r) => cell(r.title, r.category?.name) },
      { label: "Completed", render: (r) => formatDay(r.completionDate) },
      { label: "Status", render: published },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, full: true },
      { name: "categoryId", label: "Category", type: "combobox", required: true, optionsFrom: "project-categories", help: "Type a category. A new name is created automatically." },
      { name: "completionDate", label: "Completion date", type: "date", required: true },
      { name: "image", label: "Image", type: "image", file: "image", imageKey: "imageUrl", required: true, full: true },
      { name: "description", label: "Description", type: "textarea", required: true, rows: 5, full: true, help: "At least 10 characters." },
      { name: "slug", label: "Page address (slug)", type: "slug", slugFrom: "title", required: true, help: "Filled in from the title. Lowercase letters, numbers and hyphens." },
      sortOrderField,
      { name: "imageAlt", label: "Image description (for accessibility)", type: "text", nullable: true, full: true },
      publishedField(true),
    ],
  },
  {
    key: "gallery-categories",
    title: "Gallery categories",
    singular: "category",
    description: "Filter buttons on the Gallery page.",
    group: "gallery",
    endpoint: "/gallery-categories/admin",
    paged: "client",
    pageSize: 20,
    search: true,
    parse: parseList("categories"),
    titleOf: (r) => r.name,
    canDelete: true,
    deleteNote: "A category that still has photos cannot be deleted.",
    columns: categoryColumns,
    fields: nameSlugDescription,
  },
  {
    key: "gallery",
    title: "Gallery",
    singular: "photo",
    description: "Photos shown on the Gallery page.",
    group: "gallery",
    endpoint: "/gallery/admin",
    multipart: true,
    paged: "server",
    pageSize: 20,
    search: true,
    filters: publishedFilter,
    parse: parseList("galleryItems"),
    titleOf: (r) => r.title,
    status: { mode: "endpoint", key: "isPublished" },
    canDelete: true,
    columns: [
      { label: "", width: "64px", render: (r) => thumb(r.imageUrl, r.imageAlt) },
      { label: "Photo", render: (r) => cell(r.title, r.description) },
      { label: "Category", render: (r) => r.category?.name },
      { label: "Status", render: published },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, full: true },
      { name: "categoryId", label: "Category", type: "combobox", required: true, optionsFrom: "gallery-categories", help: "Type a category. A new name is created automatically." },
      sortOrderField,
      { name: "description", label: "Description", type: "textarea", rows: 3, full: true, nullable: true },
      { name: "image", label: "Photo", type: "image", file: "image", imageKey: "imageUrl", required: true, full: true },
      { name: "imageAlt", label: "Photo description (for accessibility)", type: "text", nullable: true, full: true },
      publishedField(),
    ],
  },
  {
    key: "blog-categories",
    title: "Blog categories",
    singular: "category",
    description: "Topics for blog posts.",
    group: "blog",
    endpoint: "/blog-categories/admin",
    paged: "client",
    pageSize: 20,
    search: true,
    parse: parseList("categories"),
    titleOf: (r) => r.name,
    canDelete: true,
    deleteNote: "A category that still has posts cannot be deleted.",
    columns: categoryColumns,
    fields: nameSlugDescription,
  },
  {
    key: "blog-tags",
    title: "Blog tags",
    singular: "tag",
    description: "Tags that can be added to blog posts.",
    group: "blog",
    endpoint: "/blog-tags/admin",
    paged: "client",
    pageSize: 20,
    search: true,
    parse: parseList("tags"),
    titleOf: (r) => r.name,
    canDelete: true,
    deleteNote: "A tag that is still used by posts cannot be deleted.",
    columns: [
      { label: "Name", render: (r) => cell(r.name) },
      { label: "Slug", render: (r) => <code>{r.slug}</code> },
      { label: "Posts", render: (r) => r._count?.blogs ?? "—" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "slug", label: "Slug", type: "slug", slugFrom: "name", required: true },
    ],
  },
  {
    key: "blogs",
    title: "Blog posts",
    singular: "post",
    description: "Articles on the Blogs page.",
    group: "blog",
    endpoint: "/blogs/admin",
    canDelete: true,
    paged: "server",
    pageSize: 15,
    search: true,
    filters: [
      { name: "status", label: "All posts", options: [{ value: "PUBLISHED", label: "Published" }, { value: "DRAFT", label: "Drafts" }] },
      { name: "isFeatured", label: "Featured or not", options: [{ value: "true", label: "Featured" }, { value: "false", label: "Not featured" }] },
    ],
    parse: parseList("blogs"),
    titleOf: (r) => r.title,
    status: { mode: "field", key: "status", on: "PUBLISHED", off: "DRAFT", label: ["Published", "Draft"] },
    columns: [
      { label: "Post", render: (r) => cell(r.title, r.excerpt) },
      { label: "Category", render: (r) => r.category?.name ?? "—" },
      { label: "Author", render: (r) => r.author?.fullName ?? r.authorName ?? "—" },
      { label: "Status", render: (r) => (r.status === "PUBLISHED" ? <Badge tone="ok">Published</Badge> : <Badge tone="warn">Draft</Badge>) },
      { label: "", render: (r) => (r.isFeatured ? <Badge tone="gold">Featured</Badge> : null) },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, full: true },
      { name: "slug", label: "Slug", type: "slug", slugFrom: "title", required: true, help: "The page address: /blog/your-slug" },
      { name: "status", label: "Status", type: "select", required: true, defaultValue: "DRAFT", options: [{ value: "DRAFT", label: "Draft (hidden)" }, { value: "PUBLISHED", label: "Published" }] },
      { name: "excerpt", label: "Summary", type: "textarea", rows: 3, full: true, nullable: true, help: "Shown on the blog cards." },
      { name: "content", label: "Content", type: "richtext", full: true },
      { name: "categoryId", label: "Category", type: "combobox", optionsFrom: "blog-categories", nullable: true, help: "Type a category. A new name is created automatically." },
      { name: "readingTime", label: "Reading time (minutes)", type: "number", min: 1, defaultValue: 1 },
      { name: "tagIds", label: "Tags", type: "multiselect", optionsFrom: "blog-tags", full: true },
      { name: "featuredImage", label: "Featured image address", type: "url", nullable: true, full: true, picker: true, help: "Choose a picture from the media library, or paste a full web address (https://…)." },
      { name: "imageAlt", label: "Featured image description", type: "text", nullable: true, full: true },
      { name: "isFeatured", label: "Featured post", type: "toggle", defaultValue: false },
      { name: "metaTitle", label: "Search title (SEO)", type: "text", nullable: true, full: true },
      { name: "metaDescription", label: "Search description (SEO)", type: "textarea", rows: 2, nullable: true, full: true },
      { name: "focusKeyword", label: "Focus keyword", type: "text", nullable: true },
      { name: "canonicalUrl", label: "Canonical address", type: "url", nullable: true },
    ],
  },
];

const BACKLINK_STATUS: Record<string, { label: string; tone: "ok" | "warn" | "info" | "danger" | undefined }> = {
  TO_DO: { label: "To do", tone: undefined },
  IN_PROGRESS: { label: "In progress", tone: "info" },
  SUBMITTED: { label: "Submitted", tone: "warn" },
  LIVE: { label: "Live", tone: "ok" },
  REJECTED: { label: "Rejected", tone: "danger" },
  NOT_SUITABLE: { label: "Not suitable", tone: undefined },
};
const backlinkOptions = Object.entries(BACKLINK_STATUS).map(([value, s]) => ({ value, label: s.label }));

resources.push({
  key: "backlinks",
  title: "Backlinks",
  singular: "backlink",
  description: "Websites that link to Shilakshya, or could. Track each one from first idea to live link.",
  group: "content",
  endpoint: "/seo/admin/backlinks",
  paged: "server",
  pageSize: 20,
  search: true,
  filters: [{ name: "status", label: "All statuses", options: backlinkOptions }],
  parse: parseList("backlinks"),
  titleOf: (r) => r.domain,
  canDelete: true,
  columns: [
    { label: "Site", render: (r) => cell(r.domain, r.sourceUrl) },
    { label: "Links to", render: (r) => <code>{r.targetPath}</code> },
    { label: "Link text", render: (r) => r.anchorText ?? "—" },
    { label: "Status", render: (r) => <Badge tone={BACKLINK_STATUS[r.status]?.tone}>{BACKLINK_STATUS[r.status]?.label ?? r.status}</Badge> },
    { label: "Updated", render: (r) => formatDay(r.updatedAt) },
  ],
  fields: [
    { name: "sourceUrl", label: "Page that links to us", type: "url", required: true, full: true, help: "The full address of the page where the link is, or will be." },
    { name: "targetPath", label: "Page on this site", type: "text", required: true, defaultValue: "/", placeholder: "/service", help: "Starts with /" },
    { name: "anchorText", label: "Link text", type: "text", nullable: true },
    { name: "status", label: "Status", type: "select", required: true, defaultValue: "TO_DO", options: backlinkOptions },
    { name: "notes", label: "Notes", type: "textarea", rows: 3, full: true, nullable: true },
  ],
});

export const resourceByKey = (key: string) => resources.find((r) => r.key === key);
