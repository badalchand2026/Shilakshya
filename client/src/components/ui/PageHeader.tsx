import Container from "./Container";

/**
 * Banner with an underlined page title. Pass `image` for a photo banner, otherwise a navy gradient.
 * On load the photo settles with a slow zoom, the title rises in and the underline draws itself.
 */
export default function PageHeader({
  title,
  subtitle,
  image,
  overlay = "bg-black/10",
}: {
  title: string;
  subtitle?: string;
  image?: string;
  /** Tailwind class for the dark layer over the photo, e.g. "bg-black/30" */
  overlay?: string;
}) {
  return (
    <section className="relative overflow-hidden bg-linear-to-br from-navy-900 via-navy-800 to-navy-700 py-24 text-white sm:py-32 lg:py-36">
      {image && (
        <>
          <div
            aria-hidden
            className="absolute inset-0 animate-kenburns bg-cover bg-center"
            style={{ backgroundImage: `url('${image}')` }}
          />
          <div aria-hidden className={`absolute inset-0 ${overlay}`} />
        </>
      )}
      <Container className="relative">
        <h1 className="relative inline-block animate-fade-in-up pb-2 text-4xl font-bold sm:text-5xl lg:text-6xl">
          {title}
          <span aria-hidden className="absolute bottom-0 left-0 h-1 w-full origin-left animate-underline-grow bg-white" />
        </h1>
        {subtitle && (
          <p
            className={`mt-5 max-w-2xl animate-fade-in-up text-lg text-ice-100${image ? " font-medium drop-shadow-md" : ""}`}
            style={{ animationDelay: "250ms" }}
          >
            {subtitle}
          </p>
        )}
      </Container>
    </section>
  );
}
