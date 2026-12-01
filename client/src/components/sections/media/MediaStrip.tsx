import Link from "next/link";
import type { MediaCoverage } from "@/types/media";
import MediaFeature from "./MediaFeature";
import MediaList from "./MediaList";

/** "As seen in the media" strip for the home page: the lead story, four more headlines and a link to the full list. */
export default function MediaStrip({ items }: { items: MediaCoverage[] }) {
  if (items.length === 0) return null;
  const [featured, ...rest] = items;
  const more = rest.slice(0, 4);

  return (
    <section className="bg-white px-5 py-18">
      <div className="mx-auto max-w-250">
        <MediaFeature item={featured} />
        {more.length > 0 && <MediaList items={more} />}
        <div className="mt-9 text-center">
          <Link
            href="/media"
            className="inline-block rounded-[9px] bg-navy-900 px-7 py-3.25 font-heading text-[15px] font-bold text-white transition-colors hover:bg-gold-500 hover:text-navy-900"
          >
            View all {items.length} media mentions
          </Link>
        </div>
      </div>
    </section>
  );
}
