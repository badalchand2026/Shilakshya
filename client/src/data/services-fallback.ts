import type { Service } from "@/types/service";

// Shown on the site until the admin has added at least 4 services (same services as the live site).
// Their cards open in place on /service and their detail pages work at /service/<slug>.
const photo = "/images/hero/og-image.webp";

const make = (
  n: number,
  title: string,
  slug: string,
  category: string,
  shortDescription: string,
  description: string,
  benefits: string[],
): Service => ({
  id: `fallback-${slug}`,
  title,
  slug,
  category,
  shortDescription,
  description,
  benefits,
  imageUrl: photo,
  imageAlt: title,
  sortOrder: n,
});

const PLANNING = "Planning & Design";
const EXECUTION = "Execution";
const COMPLETION = "Completion & Support";

export const fallbackServices: Service[] = [
  make(
    1,
    "Consultation & Conceptualization",
    "consultation-conceptualization",
    PLANNING,
    "Transform your vision into a practical construction plan",
    "Our consultation service helps translate your ideas into viable construction plans. We work closely with you to understand your vision, requirements, and budget constraints to develop a comprehensive conceptual design that forms the foundation of your project.",
    [
      "Personalized approach to project planning",
      "Feasibility studies and budget analysis",
      "Conceptual design development",
      "Expert advice from industry professionals",
    ],
  ),
  make(
    2,
    "Architectural & Engineering Designs",
    "architectural-engineering-designs",
    PLANNING,
    "Expert architectural plans and engineering solutions",
    "Our team of qualified architects and engineers creates detailed designs that address both aesthetic and structural requirements. We ensure all designs comply with building codes while meeting your specific needs and preferences.",
    [
      "Complete architectural drawings and blueprints",
      "Structural engineering calculations",
      "MEP (Mechanical, Electrical, Plumbing) system design",
      "Sustainable design solutions",
    ],
  ),
  make(
    3,
    "Construction Management",
    "construction-management",
    EXECUTION,
    "Efficient oversight from project start to completion",
    "Our construction management service provides comprehensive oversight of your project. We coordinate all aspects of the construction process, ensuring timely completion, quality workmanship, and adherence to budget constraints.",
    [
      "Dedicated project manager assigned to your project",
      "Schedule development and resource allocation",
      "Subcontractor coordination and management",
      "Regular progress reports and communication",
    ],
  ),
  make(
    4,
    "General Contracting",
    "general-contracting",
    EXECUTION,
    "Full-service construction solutions for your project",
    "As general contractors, we take responsibility for the entire construction process. From hiring and managing subcontractors to sourcing materials and ensuring quality construction, we handle all aspects of bringing your project to life.",
    [
      "Single point of contact for all construction needs",
      "Extensive network of trusted subcontractors",
      "Material procurement and quality assurance",
      "Cost-effective construction solutions",
    ],
  ),
  make(
    5,
    "Renovation & Remodeling",
    "renovation-remodeling",
    EXECUTION,
    "Transform existing spaces into renewed environments",
    "Our renovation and remodeling services breathe new life into existing structures. Whether you're looking to update a dated space, improve functionality, or completely transform your property, our team delivers exceptional results.",
    [
      "Minimal disruption to existing structures",
      "Creative solutions for space optimization",
      "Integration of modern amenities and features",
      "Quality craftsmanship and attention to detail",
    ],
  ),
  make(
    6,
    "Municipal Compliant Drawings & Permitting",
    "municipal-compliant-drawings-permitting",
    PLANNING,
    "Navigate approvals with our regulatory expertise",
    "We handle the complex process of obtaining necessary permits and approvals from local authorities. Our team prepares all required documentation and liaises with regulatory bodies to ensure your project proceeds without legal complications.",
    [
      "Comprehensive understanding of local building codes",
      "Preparation of all required documentation",
      "Direct liaison with municipal authorities",
      "Expedited permit application process",
    ],
  ),
  make(
    7,
    "Interior & Exterior Finishing",
    "interior-exterior-finishing",
    COMPLETION,
    "Perfect every detail with our finishing expertise",
    "Our finishing services add the final touches that make your project truly stand out. From interior decorations to exterior façades, we pay meticulous attention to detail to ensure a polished and professional appearance.",
    [
      "Wide selection of finishing materials and options",
      "Custom cabinetry and millwork",
      "Expert painting and decorative finishes",
      "Landscape design and exterior enhancements",
    ],
  ),
  make(
    8,
    "Quality Control & Inspection",
    "quality-control-inspection",
    COMPLETION,
    "Rigorous standards ensure excellence in construction",
    "Quality is our priority. Our comprehensive inspection processes and quality control measures ensure every aspect of your project meets or exceeds industry standards, building codes, and your expectations.",
    [
      "Regular site inspections throughout construction",
      "Material testing and verification",
      "Adherence to international quality standards",
      "Detailed quality assurance documentation",
    ],
  ),
  make(
    9,
    "Complete Project Handover",
    "complete-project-handover",
    COMPLETION,
    "Seamless transition from construction to occupation",
    "Our project handover service ensures a smooth transition upon completion of construction. We provide all necessary documentation, training, and support to help you take possession of your newly constructed or renovated space.",
    [
      "Comprehensive operations and maintenance manuals",
      "Guided walkthrough of completed spaces",
      "Training on building systems and equipment",
      "Warranty documentation and contact information",
    ],
  ),
  make(
    10,
    "Post-Construction Support",
    "post-construction-support",
    COMPLETION,
    "Ongoing assistance even after project completion",
    "Our relationship with clients extends beyond project completion. We provide comprehensive post-construction support, addressing any concerns that may arise and ensuring your continued satisfaction with our work.",
    [
      "Responsive maintenance and repair services",
      "Warranty fulfillment and claim assistance",
      "Building system troubleshooting",
      "Future renovation and expansion consultation",
    ],
  ),
  make(
    11,
    "Landscape Designing",
    "landscape-designing",
    PLANNING,
    "Outdoor spaces designed to complete your property",
    "Complete your property with thoughtfully designed outdoor spaces that enhance your overall architectural vision.",
    ["Garden planning", "Hardscape design", "Irrigation systems", "Outdoor living areas"],
  ),
];
