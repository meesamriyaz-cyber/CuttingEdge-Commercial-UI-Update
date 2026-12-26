import {
  ClipboardCheck,
  Code2,
  Compass,
  HardDrive,
  Layers,
  Network,
  Rocket,
  Search,
  ShieldCheck,
  Wrench,
} from "lucide-react";

import amcHeroPhoto from "../assets/images/editorial/service_amc.jpg";
import networkingPhoto from "../assets/images/editorial/stage_networking.jpg";
import workstationPhoto from "../assets/images/editorial/stage_workstation.jpg";
import printerPhoto from "../assets/images/editorial/stage_printer.jpg";
import upsPhoto from "../assets/images/editorial/stage_ups.jpg";
import webdevHeroPhoto from "../assets/images/editorial/service_webdev.jpg";

import demoEcommerceImg from "../assets/images/editorial/demo_ecommerce_portal.jpg";
import demoDashboardImg from "../assets/images/editorial/demo_analytics_dashboard.jpg";
import demoCivicImg from "../assets/images/editorial/demo_civic_portal.jpg";
import demoHospitalityImg from "../assets/images/editorial/demo_hospitality_site.jpg";
import demoClinicImg from "../assets/images/editorial/demo_clinic_app.jpg";

export const SERVICE_MEDIA_BY_SLUG = {
  "office-network-installation": networkingPhoto,
  "amc-maintenance": amcHeroPhoto,
  "repairs-troubleshooting": printerPhoto,
  "enterprise-it-solutions": workstationPhoto,
  "web-development": webdevHeroPhoto,
};

export const SERVICE_META_BY_SLUG = {
  "office-network-installation": "Site survey · Structured cabling · Wi-Fi & LAN",
  "amc-maintenance": "Preventive checks · Priority dispatch · SLA reports",
  "repairs-troubleshooting": "Diagnostics · On-site support · Genuine parts",
  "enterprise-it-solutions": "Procurement · Deployment · Managed IT",
  "web-development": "Websites · Custom web apps · Dashboards & portals",
};

export const WEB_DEV_DEMO_CATEGORIES = [
  "All",
  "Business Sites",
  "E-Commerce",
  "Web Apps",
  "Dashboards",
  "Public Sector",
];

export const WEB_DEV_DEMOS = [
  {
    id: "hardware-commerce",
    index: "01",
    title: "B2B Hardware Catalogue & Ordering Portal",
    category: "E-Commerce",
    typeLabel: "Reference Build",
    deliveryWindow: "5–7 weeks",
    summary:
      "Fast product catalogue with structured category filters, customer login tiers, cart checkout, and GST-ready invoice workflows designed for regional distributors.",
    highlights: [
      "Dual pricing visibility for guests and signed-in accounts",
      "Quote request workflow alongside direct cart checkout",
      "Admin inventory, category, and order status management",
    ],
    stack: "React · Node.js · REST API · Responsive UI",
    image: demoEcommerceImg,
    imageAlt: "Laptop showing a B2B hardware e-commerce storefront with product cards and search",
    enquiryPrompt:
      "I am interested in a B2B catalogue / e-commerce web application similar to the B2B Hardware Catalogue & Ordering Portal demo.\n\nApproximate products/categories:\nKey features needed (cart, GST invoices, quotes, login roles):\nPreferred timeline:",
  },
  {
    id: "ops-analytics-dashboard",
    index: "02",
    title: "Operations & Service Analytics Console",
    category: "Dashboards",
    typeLabel: "Concept Demo",
    deliveryWindow: "4–6 weeks",
    summary:
      "Centralized executive dashboard tracking uptime, ticket volume, branch activity, and financial KPIs in real time with exportable tabular views.",
    highlights: [
      "Interactive trend charts and filterable KPI tables",
      "Role-based views for managers, staff, and leadership",
      "Dark and light theme support for office monitoring",
    ],
    stack: "React · Data Visualization · Role-Based Auth",
    image: demoDashboardImg,
    imageAlt: "Desktop monitor displaying a dark-mode operations analytics dashboard with line charts",
    enquiryPrompt:
      "I would like a quote for a custom operations dashboard similar to the Operations & Service Analytics Console demo.\n\nData sources / modules to track:\nNumber of user roles:\nPreferred timeline:",
  },
  {
    id: "public-procurement-portal",
    index: "03",
    title: "Institutional Tender & Enquiry Portal",
    category: "Public Sector",
    typeLabel: "Sample Portal",
    deliveryWindow: "6–8 weeks",
    summary:
      "Structured web portal for departments, universities, and institutions to publish notices, collect vendor enquiries, attach documents, and track approvals.",
    highlights: [
      "Searchable notice board with document attachment links",
      "Verified account onboarding and formal quote tracking",
      "Accessible desktop and tablet layouts for office staff",
    ],
    stack: "React · Express · Document Upload · PDF Export",
    image: demoCivicImg,
    imageAlt: "Laptop and tablet showing a public sector procurement and tender listing portal",
    enquiryPrompt:
      "I need a quote for an institutional portal similar to the Institutional Tender & Enquiry Portal demo.\n\nDepartment / organization type:\nDocument & approval workflows needed:\nPreferred timeline:",
  },
  {
    id: "hospitality-booking-site",
    index: "04",
    title: "Boutique Hospitality & Travel Website",
    category: "Business Sites",
    typeLabel: "Concept Demo",
    deliveryWindow: "3–4 weeks",
    summary:
      "Editorial marketing website tailored for Kashmir hotels, resorts, and tour operators with clean room showcases, availability enquiry bars, and fast mobile loading.",
    highlights: [
      "High-contrast photo galleries optimized for mobile networks",
      "Date, guest count, and booking enquiry capture form",
      "SEO-friendly page structure and WhatsApp/email handoff",
    ],
    stack: "React · SEO Structure · Booking Enquiry Flow",
    image: demoHospitalityImg,
    imageAlt: "Laptop displaying a boutique Himalayan lodge website with alpine lake imagery and booking bar",
    enquiryPrompt:
      "I would like a quote for a business website similar to the Boutique Hospitality & Travel Website demo.\n\nBusiness name & industry:\nPages / booking features needed:\nPreferred timeline:",
  },
  {
    id: "clinic-scheduling-app",
    index: "05",
    title: "Clinic Appointment & Schedule Web App",
    category: "Web Apps",
    typeLabel: "Concept Demo",
    deliveryWindow: "4–6 weeks",
    summary:
      "Clean scheduling and patient-flow web app for clinics, diagnostics labs, and service desks featuring calendar slots, staff rosters, and intake forms.",
    highlights: [
      "Weekly calendar grid with instant slot booking and rescheduling",
      "Tablet-friendly reception desk view with daily queue summary",
      "Automated confirmation alerts and follow-up tracking",
    ],
    stack: "React · Calendar UI · API Integrations",
    image: demoClinicImg,
    imageAlt: "Tablet and laptop showing a clinic appointment booking and schedule calendar web app",
    enquiryPrompt:
      "I am looking for a custom web app similar to the Clinic Appointment & Schedule Web App demo.\n\nNumber of doctors / staff / counters:\nBooking or patient workflow requirements:\nPreferred timeline:",
  },
];

export const WEB_DEV_CAPABILITIES = [
  {
    title: "Business & Institutional Sites",
    text: "Fast, mobile-ready websites for companies, schools, hotels, and offices with clear lead capture.",
  },
  {
    title: "Custom Web Applications",
    text: "Booking tools, internal portals, enquiry trackers, and multi-role workflows tailored to how your team operates.",
  },
  {
    title: "E-Commerce & Catalogue Systems",
    text: "Online stores, B2B product catalogues, GST invoice generation, and quote-request flows.",
  },
  {
    title: "Dashboards, APIs & Deployment",
    text: "Admin consoles, third-party integrations, cloud hosting setup, SSL, and ongoing maintenance.",
  },
];

const SERVICE_CONTENT = {
  "web-development": {
    image: webdevHeroPhoto,
    imageAlt: "Software engineering desk displaying responsive website layouts and code",
    pricingNote:
      "Final quote depends on pages, custom features, integrations, and hosting setup.",
    drawerSpecs: [
      { label: "Category", value: "Web Development" },
      { label: "Coverage", value: "Remote & On-Site Consultation" },
      { label: "Delivery", value: "Design, Build & Deployment" },
      { label: "Typical Scope", value: "Websites, Web Apps & Portals" },
    ],
    stepsHeading: "How a web project moves from idea to launch",
    stepsSubheading:
      "Clear milestones, transparent scope, and direct collaboration with our Srinagar development team.",
    steps: [
      {
        icon: Compass,
        title: "Discovery & Brief",
        body: "Share your goals, target audience, reference demos, and required pages or app workflows.",
      },
      {
        icon: Code2,
        title: "Proposal & Milestones",
        body: "Receive a fixed-scope project quote with timeline, deliverables, and design direction before coding starts.",
      },
      {
        icon: Rocket,
        title: "Build, QA & Launch",
        body: "Responsive development, testing across devices, domain & SSL deployment, and optional handover training.",
      },
    ],
    cta: {
      title: "Have a website or web app in mind?",
      authenticatedCopy:
        "Share your project goals, pages, or demo reference and receive a tailored development quote.",
      guestCopy:
        "Sign in to share your project brief and track your custom web development quote.",
      buttonLabel: "Request Web Quote",
    },
    enquiry: {
      eyebrow: "Web Project Request",
      sideDescription:
        "Tell us what you want to build—a business website, custom web app, dashboard, or online store. Our team will follow up with a clear scope and project quote.",
      sideNote:
        "You can reference any demo from our gallery, attach target launch dates, and track your proposal in your account.",
      formHeading: "Project Brief",
      formSubtitle:
        "Outline your pages, features, and reference examples for an accurate estimate.",
      placeholder:
        "Describe your website or web app idea, target users, key features (booking, login, payments, dashboard, CMS), any reference demo you liked, and your preferred launch timeline.",
      buttonLabel: "Request Web Quote",
    },
    cardButtonLabel: "Request Quote",
  },
  "office-network-installation": {
    image: networkingPhoto,
    imageAlt: "Structured fiber and Ethernet networking cables inside an enterprise server rack",
    pricingNote:
      "Final estimate depends on floor layout, cabling points, rack hardware, and site location across J&K.",
    drawerSpecs: [
      { label: "Category", value: "Networking" },
      { label: "Coverage", value: "Srinagar & Kashmir Division" },
      { label: "Delivery", value: "Site Survey & On-Site Install" },
      { label: "Typical Scope", value: "LAN, Fiber, Rack & Wi-Fi" },
    ],
    stepsHeading: "Deployment process",
    stepsSubheading: "Structured planning from site walk-through to labelled rack handover.",
    steps: [
      {
        icon: ClipboardCheck,
        title: "Site Survey",
        body: "On-site walk-through to map drop points, conduit paths, wireless coverage, and rack placement.",
      },
      {
        icon: Network,
        title: "BOQ & Network Quote",
        body: "Itemized bill of quantities covering switches, cabling, fiber uplinks, and installation labour.",
      },
      {
        icon: ShieldCheck,
        title: "Install & Testing",
        body: "Clean termination, port labelling, speed testing, and handover documentation in your workspace.",
      },
    ],
    cta: {
      title: "Planning a new office or campus network?",
      authenticatedCopy:
        "Share your floor count, user seats, and location for a tailored installation estimate.",
      guestCopy:
        "Sign in to submit your site details and schedule a network survey.",
      buttonLabel: "Request Service",
    },
    enquiry: {
      eyebrow: "Network Installation Request",
      sideDescription:
        "Share your building layout, approximate LAN/Wi-Fi points, and site location. Our Srinagar network engineers will prepare a BOQ and schedule.",
      sideNote: "Track survey updates, BOQs, and PDF quotes right from your account.",
      formHeading: "Network Requirement",
      formSubtitle:
        "Include room or floor count, number of users/devices, and preferred timeline.",
      placeholder:
        "Describe your office/campus layout, site location, number of network points or floors, Wi-Fi needs, and preferred installation timeline.",
      buttonLabel: "Submit Enquiry",
    },
    cardButtonLabel: "Request Service",
  },
  "amc-maintenance": {
    image: amcHeroPhoto,
    imageAlt: "IT engineer checking server rack connections during a preventive maintenance audit",
    pricingNote:
      "Final contract value depends on asset count, site location across J&K, and SLA response tier.",
    drawerSpecs: [
      { label: "Category", value: "Maintenance & AMC" },
      { label: "Coverage", value: "Srinagar & Kashmir Division" },
      { label: "Delivery", value: "On-Site & Remote SLA" },
      { label: "Typical Scope", value: "Desktops, Printers & Racks" },
    ],
    stepsHeading: "AMC onboarding process",
    stepsSubheading: "Predictable preventive care built for institutional uptime.",
    steps: [
      {
        icon: ClipboardCheck,
        title: "Asset Audit",
        body: "Inventory review of desktops, laptops, printers, UPS units, and networking hardware across your site.",
      },
      {
        icon: ShieldCheck,
        title: "SLA Proposal",
        body: "Annual maintenance contract detailing visit frequency, response windows, and spare-part coverage.",
      },
      {
        icon: Wrench,
        title: "Ongoing Care",
        body: "Scheduled preventive checks, priority break-fix dispatch, and status tracking in your workspace.",
      },
    ],
    cta: {
      title: "Ready to set up an AMC contract?",
      authenticatedCopy:
        "Share your device inventory and preferred SLA tier to receive an annual maintenance proposal.",
      guestCopy:
        "Sign in to submit your asset count and receive a formal AMC proposal.",
      buttonLabel: "Request AMC Quote",
    },
    enquiry: {
      eyebrow: "AMC & Maintenance Request",
      sideDescription:
        "Share your device count, hardware types, and site location. We will prepare a tailored annual maintenance contract with clear SLA terms.",
      sideNote: "Review contract scope, validity dates, and PDF proposals inside your account.",
      formHeading: "AMC Asset Details",
      formSubtitle: "List approximate quantities so we can calculate an accurate annual plan.",
      placeholder:
        "Describe your site location, approximate counts of desktops, laptops, printers, UPS units, or servers, and preferred response SLA.",
      buttonLabel: "Submit Enquiry",
    },
    cardButtonLabel: "Request AMC",
  },
  "repairs-troubleshooting": {
    image: printerPhoto,
    imageAlt: "Enterprise multifunction printer and office hardware ready for diagnostic servicing",
    pricingNote:
      "Diagnostic charges start from ₹200; final repair cost depends on faulty component and OEM spare pricing.",
    drawerSpecs: [
      { label: "Category", value: "Repairs & Diagnostics" },
      { label: "Coverage", value: "Workshop & On-Site Visit" },
      { label: "Delivery", value: "Diagnostics & Part Replacement" },
      { label: "Typical Scope", value: "Laptops, Printers, UPS & PCs" },
    ],
    stepsHeading: "Repair workflow",
    stepsSubheading: "Fast fault isolation with transparent estimates before any part is replaced.",
    steps: [
      {
        icon: Search,
        title: "Diagnostics",
        body: "Hardware and software fault check at our Srinagar desk or via technician dispatch to your office.",
      },
      {
        icon: ShieldCheck,
        title: "Repair Estimate",
        body: "Clear quote for genuine OEM replacement parts and labour issued for approval before repair begins.",
      },
      {
        icon: Wrench,
        title: "Fix & Handover",
        body: "Component replacement, stress testing, and warranty documentation on replaced parts.",
      },
    ],
    cta: {
      title: "Need a device diagnosed or repaired?",
      authenticatedCopy:
        "Describe the model and issue so our technicians can advise on drop-off or on-site servicing.",
      guestCopy:
        "Sign in to log your repair request and receive a diagnostic estimate.",
      buttonLabel: "Request Repair",
    },
    enquiry: {
      eyebrow: "Repair & Diagnostic Request",
      sideDescription:
        "Tell us the device brand, model, and symptoms. Our technicians will confirm next steps for on-site visit or workshop diagnostics.",
      sideNote: "No part replacement proceeds until you approve the written estimate.",
      formHeading: "Device Issue Details",
      formSubtitle: "Include model number, visible error messages, and whether on-site support is needed.",
      placeholder:
        "Share the device type/model (laptop, desktop, printer, UPS), fault symptoms, error codes if any, and whether you need an on-site visit.",
      buttonLabel: "Submit Enquiry",
    },
    cardButtonLabel: "Request Repair",
  },
  "enterprise-it-solutions": {
    image: workstationPhoto,
    imageAlt: "Enterprise workstation setup configured for institutional and business operations",
    pricingNote:
      "Final proposal depends on hardware/software scope, rollout locations, and long-term support requirements.",
    drawerSpecs: [
      { label: "Category", value: "Enterprise IT" },
      { label: "Coverage", value: "Srinagar & Kashmir Division" },
      { label: "Delivery", value: "Consulting, Supply & Rollout" },
      { label: "Typical Scope", value: "Multi-Site IT Infrastructure" },
    ],
    stepsHeading: "Engagement workflow",
    stepsSubheading: "End-to-end procurement, staging, and deployment for growing organizations.",
    steps: [
      {
        icon: Layers,
        title: "Needs Assessment",
        body: "Alignment on workloads, user counts, compliance needs, and phased rollout budgets.",
      },
      {
        icon: ShieldCheck,
        title: "Integrated Proposal",
        body: "Consolidated commercial quote combining OEM hardware, licensing, cabling, and rollout support.",
      },
      {
        icon: HardDrive,
        title: "Staged Deployment",
        body: "Imaging, asset tagging, on-site commissioning, and post-deployment handover support.",
      },
    ],
    cta: {
      title: "Planning an office rollout or IT upgrade?",
      authenticatedCopy:
        "Share your department goals and timeline to receive a structured enterprise proposal.",
      guestCopy:
        "Sign in to submit your rollout requirements and track proposal updates.",
      buttonLabel: "Request Proposal",
    },
    enquiry: {
      eyebrow: "Enterprise IT Proposal",
      sideDescription:
        "Outline your infrastructure upgrade, multi-branch rollout, or managed IT requirements. Our Srinagar desk will prepare a consolidated proposal.",
      sideNote: "Track approvals, commercial proposals, and PDF quotes from one workspace.",
      formHeading: "Project Scope",
      formSubtitle: "Describe your organization size, goals, and target rollout schedule.",
      placeholder:
        "Describe your organization, number of offices or users, hardware/networking/software scope needed, and preferred timeline.",
      buttonLabel: "Submit Enquiry",
    },
    cardButtonLabel: "Request Service",
  },
};

export function getServiceImage(service) {
  if (service?.slug && SERVICE_MEDIA_BY_SLUG[service.slug]) {
    return SERVICE_MEDIA_BY_SLUG[service.slug];
  }
  const cat = (service?.category || "").toLowerCase();
  if (cat.includes("network")) return networkingPhoto;
  if (cat.includes("maint")) return amcHeroPhoto;
  if (cat.includes("repair")) return printerPhoto;
  if (cat.includes("dev") || cat.includes("web")) return webdevHeroPhoto;
  if (cat.includes("power") || cat.includes("ups")) return upsPhoto;
  return workstationPhoto;
}

export function getServiceContent(service) {
  const slug = service?.slug || "";
  if (SERVICE_CONTENT[slug]) {
    return SERVICE_CONTENT[slug];
  }
  const fallbackImage = getServiceImage(service);
  return {
    image: fallbackImage,
    imageAlt: service?.name || "Cutting Edge Enterprises service",
    pricingNote:
      "Final estimate depends on project scope, deliverables, and required timeline.",
    drawerSpecs: [
      { label: "Category", value: service?.category || "Professional Service" },
      { label: "Coverage", value: "Srinagar & Kashmir Division" },
      { label: "Delivery", value: "Remote & On-Site" },
      { label: "Pricing", value: "Custom Quotation" },
    ],
    stepsHeading: "How we work",
    stepsSubheading: "Clear scope, transparent pricing, and tracked delivery inside your workspace.",
    steps: [
      {
        icon: ClipboardCheck,
        title: "Requirement Review",
        body: "Clear scope confirmation and technical review with our Srinagar team.",
      },
      {
        icon: ShieldCheck,
        title: "Transparent Proposal",
        body: "Detailed itemized quotation issued before any work begins.",
      },
      {
        icon: Wrench,
        title: "Tracked Delivery",
        body: "Milestone progress and quote updates directly inside your workspace.",
      },
    ],
    cta: {
      title: "Ready to get started?",
      authenticatedCopy:
        "Share your requirements and receive a tailored quotation in your workspace.",
      guestCopy:
        "Sign in to submit your requirement and track quote updates.",
      buttonLabel: "Request Service",
    },
    enquiry: {
      eyebrow: "Service Request",
      sideDescription:
        "Share your scope and timeline. Our Srinagar team will review and respond with a tailored quotation.",
      sideNote: "Track approvals and PDF quotes right from your account.",
      formHeading: "Service Enquiry",
      formSubtitle: "Provide as much context as possible for an accurate quote.",
      placeholder:
        "Describe your requirement, goals, scope, and preferred timeline.",
      buttonLabel: "Submit Enquiry",
    },
    cardButtonLabel: "Request Service",
  };
}
