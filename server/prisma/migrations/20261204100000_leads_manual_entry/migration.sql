-- AlterTable
ALTER TABLE "contact_inquiries" ALTER COLUMN "email" DROP NOT NULL,
ADD COLUMN "source" VARCHAR(30),
ADD COLUMN "address" VARCHAR(200),
ADD COLUMN "isManual" BOOLEAN NOT NULL DEFAULT false;
