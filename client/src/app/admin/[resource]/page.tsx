"use client";

import { notFound, useParams } from "next/navigation";
import Analytics from "@/components/admin/pages/Analytics";
import Inquiries from "@/components/admin/pages/Inquiries";
import MediaLibrary from "@/components/admin/pages/MediaLibrary";
import PageText from "@/components/admin/pages/PageText";
import SeoApprovals from "@/components/admin/pages/SeoApprovals";
import SiteSeo from "@/components/admin/pages/SiteSeo";
import ResourceManager from "@/components/admin/ResourceManager";
import Settings from "@/components/admin/pages/Settings";
import Users from "@/components/admin/pages/Users";
import { resourceByKey } from "@/lib/admin/resources";

/** One route for every admin section: /admin/services, /admin/blogs, /admin/inquiries … */
export default function AdminSectionPage() {
  const { resource: key } = useParams<{ resource: string }>();

  if (key === "leads" || key === "inquiries") return <Inquiries />;
  if (key === "analytics") return <Analytics />;
  if (key === "page-text") return <PageText />;
  if (key === "site-seo") return <SiteSeo />;
  if (key === "media-library") return <MediaLibrary />;
  if (key === "seo-approvals") return <SeoApprovals />;
  if (key === "users") return <Users />;
  if (key === "settings") return <Settings />;

  const resource = resourceByKey(key);
  if (!resource) notFound();
  // key makes React start a fresh manager (and fresh filters) when you move between sections
  return <ResourceManager key={resource.key} resource={resource} />;
}
