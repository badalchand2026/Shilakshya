import type { MediaCoverage } from "@/types/media";

/**
 * Shown only while the API has no published media coverage (or is unreachable).
 * Once records are published from the admin, they replace this list automatically.
 */
const story = (i: number, name: string, headline: string, url: string, extra: Partial<MediaCoverage> = {}): MediaCoverage => ({
  id: `fallback-${i}`,
  name,
  headline,
  excerpt: "",
  url,
  imageUrl: "",
  imageAlt: null,
  sortOrder: i,
  ...extra,
});

export const fallbackMedia: MediaCoverage[] = [
  story(1, "Ekantipur", "डिजिटल प्रविधिबाट घर निर्माणमा लागत र समय घटाउँदै शिलाक्ष्य र फोरफ्रन्ट", "https://ekantipur.com/market/2026/10/16/shilakshya-and-forefront-are-reducing-cost-and-time-in-home-construction-through-digital-technology-35-44.html", {
    excerpt: "शिलाक्ष्य गृह निर्माणका आशित अधिकारी र सायन प्याकुरेल तथा फोरफ्रन्ट इन्जिनियरिङका महेश कार्की र सुधीर थापाले एक कार्यक्रमबीच समझदारी पत्र साटासाट गरे ।",
    imageUrl: "/images/media/signing.jpg",
    imageAlt: "Shilakshya and Forefront Engineering MoU signing ceremony",
  }),
  story(2, "Radio Kathmandu", "डिजिटल प्रविधिबाट घर निर्माणको लागत र समय घटाउने लक्ष्यसहित शिलाक्ष्य र फोरफ्रन्टबीच सहकार्य", "https://radiokathmandu.com/?p=17584"),
  story(3, "Khabarbook", "डिजिटल प्रविधिबाट घर निर्माणमा लागत र समय घटाउने लक्ष्यमा शिलाक्ष्य र फोरफ्रन्ट", "https://khabarbook.com/archives/129148"),
  story(4, "Nepal Standard", "Shilakshya and Forefront team up to cut the cost and delays of building a house with digital tools", "https://nepalstandard.com/news/shilakshya-forefront-digital-construction-bim-mou"),
  story(5, "Sajha Pati", "डिजिटल प्रविधिबाट घर निर्माणमा लागत र समय घटाउने लक्ष्यमा शिलाक्ष्य र फोरफ्रन्ट", "https://sajhapati.com/article/ddijittl-prvidhibaatt-ghr-nirmaannmaa-laagt-r-smy-ghttaaune-lkssymaa-shilaakssy-r-phorphrntt?lang=en"),
  story(6, "Setopati", "डिजिटल प्रविधिबाट घर निर्माणमा लागत र समय घटाउने लक्ष्यमा शिलाक्ष्य र फोरफ्रन्ट", "https://www.setopati.com/kinmel/others/400907"),
  story(7, "Baahrakhari", "डिजिटल प्रविधिबाट घर निर्माणको लागत घटाउँदै शिलाक्ष्य र फोरफ्रन्ट", "https://baahrakhari.com/detail/505165"),
  story(8, "Odapalika", "डिजिटल प्रविधिबाट घर निर्माणमा लागत र समय घटाउने लक्ष्यमा शिलाक्ष्य र फोरफ्रन्ट", "https://www.odapalika.com/detail/12213"),
  story(9, "News24 Nepal", "शिलाक्ष्य गृह निर्माण र फोरफ्रन्ट इन्जिनियरिङबीच सहकार्य", "https://www.news24nepal.com/detail/13945"),
  story(10, "Kalakarmi", "डिजिटल प्रविधिबाट घर निर्माणमा लागत र समय घटाउने लक्ष्यमा शिलाक्ष्य र फोरफ्रन्ट", "https://www.kalakarmi.com/economics/corporate/245121/"),
  story(11, "Rastrabani", "डिजिटल प्रविधिबाट घर निर्माणको लागत र समय घटाउने लक्ष्यसहित शिलाक्ष्य र फोरफ्रन्टबीच सहकार्य", "https://rastrabani.com/archives/118477"),
];
