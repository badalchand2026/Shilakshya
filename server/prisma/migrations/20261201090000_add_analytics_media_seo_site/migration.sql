-- CreateEnum
CREATE TYPE "AnalyticsEventType" AS ENUM ('PAGEVIEW', 'PAGE_LEAVE', 'PHONE_CLICK', 'EMAIL_CLICK', 'FORM_START', 'FORM_SUBMIT', 'OUTBOUND_CLICK');

-- CreateEnum
CREATE TYPE "SeoSubmissionStatus" AS ENUM ('PENDING', 'PUBLISHED', 'CHANGES_REQUESTED', 'REJECTED');

-- CreateEnum
CREATE TYPE "BacklinkStatus" AS ENUM ('TO_DO', 'IN_PROGRESS', 'SUBMITTED', 'LIVE', 'REJECTED', 'NOT_SUITABLE');

-- CreateTable
CREATE TABLE "analytics_events" (
    "id" UUID NOT NULL,
    "type" "AnalyticsEventType" NOT NULL,
    "visitorId" VARCHAR(64) NOT NULL,
    "sessionId" VARCHAR(64) NOT NULL,
    "path" VARCHAR(500) NOT NULL,
    "referrer" VARCHAR(500),
    "target" VARCHAR(500),
    "durationMs" INTEGER,
    "scrollDepth" INTEGER,
    "device" VARCHAR(20),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "analytics_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "media_assets" (
    "id" UUID NOT NULL,
    "filename" VARCHAR(255) NOT NULL,
    "url" VARCHAR(500) NOT NULL,
    "originalName" VARCHAR(255) NOT NULL,
    "mimeType" VARCHAR(100) NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "alt" VARCHAR(255),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "media_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "site_settings" (
    "key" VARCHAR(100) NOT NULL,
    "value" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "site_settings_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "seo_submissions" (
    "id" UUID NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "slug" VARCHAR(255) NOT NULL,
    "excerpt" TEXT,
    "content" JSONB,
    "featuredImage" VARCHAR(500),
    "imageAlt" VARCHAR(255),
    "metaTitle" VARCHAR(255),
    "metaDescription" VARCHAR(500),
    "focusKeyword" VARCHAR(255),
    "status" "SeoSubmissionStatus" NOT NULL DEFAULT 'PENDING',
    "note" TEXT,
    "blogId" UUID,
    "submittedBy" VARCHAR(100) NOT NULL DEFAULT 'agent',
    "decidedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "seo_submissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "backlinks" (
    "id" UUID NOT NULL,
    "sourceUrl" VARCHAR(1000) NOT NULL,
    "domain" VARCHAR(255) NOT NULL,
    "targetPath" VARCHAR(500) NOT NULL DEFAULT '/',
    "anchorText" VARCHAR(255),
    "status" "BacklinkStatus" NOT NULL DEFAULT 'TO_DO',
    "notes" TEXT,
    "submittedAt" TIMESTAMP(3),
    "liveAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "backlinks_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "analytics_events_createdAt_idx" ON "analytics_events"("createdAt");

-- CreateIndex
CREATE INDEX "analytics_events_type_createdAt_idx" ON "analytics_events"("type", "createdAt");

-- CreateIndex
CREATE INDEX "analytics_events_sessionId_idx" ON "analytics_events"("sessionId");

-- CreateIndex
CREATE UNIQUE INDEX "media_assets_filename_key" ON "media_assets"("filename");

-- CreateIndex
CREATE INDEX "media_assets_createdAt_idx" ON "media_assets"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "seo_submissions_slug_key" ON "seo_submissions"("slug");

-- CreateIndex
CREATE INDEX "seo_submissions_status_idx" ON "seo_submissions"("status");

-- CreateIndex
CREATE INDEX "seo_submissions_createdAt_idx" ON "seo_submissions"("createdAt");

-- CreateIndex
CREATE INDEX "backlinks_status_idx" ON "backlinks"("status");

-- CreateIndex
CREATE INDEX "backlinks_domain_idx" ON "backlinks"("domain");
