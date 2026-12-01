import { pageMetadata } from "@/lib/site-content";
import MediaFeature from "@/components/sections/media/MediaFeature";
import MediaList from "@/components/sections/media/MediaList";
import Container from "@/components/ui/Container";
import PageHeader from "@/components/ui/PageHeader";
import { getMediaCoverage } from "@/services/mediaCoverage.service";

export async function generateMetadata() {
  return pageMetadata("media");
}

export const revalidate = 60;

export default async function MediaPage() {
  const [featured, ...rest] = await getMediaCoverage();

  return (
    <>
      <PageHeader title="Media" image="/images/banners/media-banner.png" />
      <section className="bg-white py-14 lg:py-20">
        <Container>
          <div className="mx-auto max-w-250">
          {featured ? (
            <>
              <MediaFeature item={featured} />
              {rest.length > 0 && <MediaList items={rest} />}
            </>
          ) : (
            <p className="py-10 text-center text-slate-500">No media coverage yet.</p>
          )}
          </div>
        </Container>
      </section>
    </>
  );
}
