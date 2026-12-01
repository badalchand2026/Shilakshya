import Tracker from "@/components/analytics/Tracker";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import TopBar from "@/components/layout/TopBar";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* The contact strip and the menu stay fixed together at the top while scrolling, as on the live site */}
      <div className="sticky top-0 z-50">
        <TopBar />
        <Navbar />
      </div>
      <Tracker />
      <main>{children}</main>
      <Footer />
    </>
  );
}
