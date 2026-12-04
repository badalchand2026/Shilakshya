/** Re-mounts on every navigation, so each new page fades in. Opacity only: it never breaks sticky or fixed children. */
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return <div className="animate-page-in">{children}</div>;
}
