import Container from "./Container";

/** Banner with an underlined page title. Pass `image` for a photo banner, otherwise a navy gradient. */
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
    <section
      className="relative bg-linear-to-br from-navy-900 via-navy-800 to-navy-700 bg-cover bg-center py-24 text-white sm:py-32 lg:py-36"
      style={image ? { backgroundImage: `url('${image}')` } : undefined}
    >
      {image && <div className={`absolute inset-0 ${overlay}`} />}
      <Container className="relative">
        <h1 className="inline-block border-b-4 border-white pb-2 text-4xl font-bold sm:text-5xl lg:text-6xl">{title}</h1>
        {subtitle && <p className={`mt-5 max-w-2xl text-lg text-ice-100${image ? " font-medium drop-shadow-md" : ""}`}>{subtitle}</p>}
      </Container>
    </section>
  );
}
