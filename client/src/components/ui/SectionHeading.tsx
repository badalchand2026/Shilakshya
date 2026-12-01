export default function SectionHeading({ title, accent, subtitle }: { title: string; accent: string; subtitle?: string }) {
  return (
    <div className="mx-auto mb-12 max-w-2xl text-center">
      <h2 className="text-3xl font-bold md:text-4xl">
        {title} <span className="text-gold-500">{accent}</span>
      </h2>
      {subtitle && <p className="mt-4 text-navy-700">{subtitle}</p>}
    </div>
  );
}
