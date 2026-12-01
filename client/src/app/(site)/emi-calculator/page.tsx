import { pageMetadata } from "@/lib/site-content";
import ToolWidget from "@/components/widgets/ToolWidget";

export async function generateMetadata() {
  return pageMetadata("emi-calculator");
}

export default function EmiCalculatorPage() {
  return <ToolWidget css="/widgets/emi-calculator.css" script="/widgets/emi-calculator.js" name="ShlEMI" className="shl-emi-page" />;
}
