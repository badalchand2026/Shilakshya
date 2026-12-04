import Tracker from "@/components/analytics/Tracker";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import StickyHeader from "@/components/layout/StickyHeader";
import TopBar from "@/components/layout/TopBar";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* The contact strip and the menu slide away while scrolling down and come back when scrolling up */}
      <StickyHeader>
        <TopBar />
        <Navbar />
      </StickyHeader>
      <Tracker />
      <main>{children}</main>
      <Footer />
    </>
  );
}
