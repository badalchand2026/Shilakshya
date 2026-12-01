import { pageMetadata } from "@/lib/site-content";
import ToolWidget from "@/components/widgets/ToolWidget";

export async function generateMetadata() {
  return pageMetadata("cost-calculator");
}

export default function CostCalculatorPage() {
  return <ToolWidget css="/widgets/cost-calculator.css" script="/widgets/cost-calculator.js" name="ShlCOST" className="shl-cost-page" />;
}
