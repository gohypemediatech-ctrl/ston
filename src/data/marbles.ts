export type MarbleApplication = "Kitchen" | "Stairs" | "Floor" | "Wall";

export interface MarbleCategory {
  id: string;
  tag: string;
  name: string;
  subtitle: string;
  application: MarbleApplication;
  priceRange: string;
  availableQuantity: string;
  image: string;
  images: string[];
  vendorCount: number;
  badge?: string;
}

export interface VendorDetails {
  id: string;
  businessName: string;
  contactPerson: string;
  phone: string;
  whatsapp: string;
  email: string;
  city: string;
  yardAddress: string;
  gstVerified: boolean;
  yearsInBusiness: number;
  minOrderSqFt: number;
}

export interface MarbleListing {
  id: string;
  name: string;
  origin: string;
  categoryId: string;
  applications: MarbleApplication[];
  finish: "Polished" | "Honed" | "Leather" | "Brushed";
  thickness: string;
  pricePerSqFt: number;
  availableSqFt: number;
  unlockFee: number;
  image: string;
  description: string;
  vendor: VendorDetails;
}

export const MARBLE_CATEGORIES: MarbleCategory[] = [
  {
    id: "kitchen-countertops",
    tag: "CARRARA LOT",
    name: "Kitchen Countertops",
    subtitle: "Heat-resistant, dense slabs ideal for islands & worktops",
    application: "Kitchen",
    priceRange: "From ₹280 / sq.ft",
    availableQuantity: "38,500 sq.ft available",
    image: "/images/marble-kitchen.jpg",
    images: ["/images/marble-kitchen.jpg", "/images/hero-marble.jpg"],
    vendorCount: 18,
    badge: "NEW",
  },
  {
    id: "staircase-slabs",
    tag: "HONED & GROOVED",
    name: "Staircase & Risers",
    subtitle: "Anti-skid honed & grooved blocks for grand staircases",
    application: "Stairs",
    priceRange: "From ₹210 / sq.ft",
    availableQuantity: "52,000 sq.ft available",
    image: "/images/banner-stairs.jpg",
    images: ["/images/banner-stairs.jpg", "/images/marble-travertine.jpg"],
    vendorCount: 24,
    badge: "NEW",
  },
  {
    id: "flooring-marble",
    tag: "BOOKMATCHED",
    name: "Living & Hall Flooring",
    subtitle: "Bookmatched large-format slabs for seamless floors",
    application: "Floor",
    priceRange: "From ₹165 / sq.ft",
    availableQuantity: "1,15,000 sq.ft available",
    image: "/images/hero-marble.jpg",
    images: ["/images/hero-marble.jpg", "/images/marble-kitchen.jpg"],
    vendorCount: 31,
    badge: "NEW",
  },
  {
    id: "dark-statement",
    tag: "MARKINA NOIR",
    name: "Nero & Dark Marbles",
    subtitle: "Bold veining for feature walls, bars & luxury steps",
    application: "Wall",
    priceRange: "From ₹340 / sq.ft",
    availableQuantity: "24,000 sq.ft available",
    image: "/images/editorial-nero.jpg",
    images: ["/images/editorial-nero.jpg", "/images/editorial-green-onyx.jpg"],
    vendorCount: 12,
    badge: "NEW",
  },
  {
    id: "roman-travertine",
    tag: "TIVOLI QUARRY",
    name: "Roman Beige Travertine",
    subtitle: "Warm linear travertine slabs for staircases & lobbies",
    application: "Stairs",
    priceRange: "From ₹340 / sq.ft",
    availableQuantity: "22,800 sq.ft available",
    image: "/images/marble-travertine.jpg",
    images: ["/images/marble-travertine.jpg", "/images/banner-stairs.jpg"],
    vendorCount: 15,
    badge: "MOST LOVED",
  },
  {
    id: "emerald-green-onyx",
    tag: "EXOTIC SLAB",
    name: "Emerald Green Onyx",
    subtitle: "Translucent emerald onyx for statement walls & bars",
    application: "Wall",
    priceRange: "From ₹890 / sq.ft",
    availableQuantity: "8,400 sq.ft available",
    image: "/images/editorial-green-onyx.jpg",
    images: ["/images/editorial-green-onyx.jpg", "/images/editorial-nero.jpg"],
    vendorCount: 9,
    badge: "NEW",
  },
  {
    id: "makrana-raw-blocks",
    tag: "MAKRANA HERITAGE",
    name: "Makrana Albeta Classic",
    subtitle: "Pure white crystalline marble direct from Makrana",
    application: "Floor",
    priceRange: "From ₹245 / sq.ft",
    availableQuantity: "48,500 sq.ft available",
    image: "/images/arrival-makrana-albeta.jpg",
    images: ["/images/arrival-makrana-albeta.jpg", "/images/hero-marble.jpg"],
    vendorCount: 21,
    badge: "NEW",
  },
  {
    id: "quarry-terrace-lots",
    tag: "BOOKMATCHED SLAB",
    name: "Statuario Venato Slab",
    subtitle: "Bookmatched Italian Statuario marble slabs",
    application: "Kitchen",
    priceRange: "From ₹520 / sq.ft",
    availableQuantity: "19,200 sq.ft available",
    image: "/images/arrival-statuario-vanity.jpg",
    images: ["/images/arrival-statuario-vanity.jpg", "/images/marble-kitchen.jpg"],
    vendorCount: 14,
    badge: "NEW",
  },
];

export const MARBLE_LISTINGS: MarbleListing[] = [
  {
    id: "statuario-venato",
    name: "Italian Statuario Venato",
    origin: "Carrara, Italy",
    categoryId: "kitchen-countertops",
    applications: ["Kitchen", "Floor"],
    finish: "Polished",
    thickness: "18 mm",
    pricePerSqFt: 680,
    availableSqFt: 14200,
    unlockFee: 199,
    image: "/images/marble-kitchen.jpg",
    description:
      "Crisp white crystalline base with dramatic grey-gold veining. Ideal for waterfall kitchen islands and bookmatched villa flooring.",
    vendor: {
      id: "vnd-01",
      businessName: "Rajputana Stone & Marble Yard",
      contactPerson: "Mahendra Singh Rathore",
      phone: "+91 98290 44120",
      whatsapp: "+91 98290 44120",
      email: "sales@rajputanastone.in",
      city: "Kishangarh, Rajasthan",
      yardAddress: "Plot 42, RIICO Industrial Area, Makrana Road, Kishangarh",
      gstVerified: true,
      yearsInBusiness: 22,
      minOrderSqFt: 300,
    },
  },
  {
    id: "roman-travertine-beige",
    name: "Roman Beige Travertine",
    origin: "Tivoli Quarry / Kishangarh",
    categoryId: "staircase-slabs",
    applications: ["Stairs", "Floor", "Wall"],
    finish: "Honed",
    thickness: "20 mm",
    pricePerSqFt: 340,
    availableSqFt: 22800,
    unlockFee: 149,
    image: "/images/marble-travertine.jpg",
    description:
      "Warm sandy travertine with natural linear texture and matte honed grip — preferred by architects for floating staircases and lobbies.",
    vendor: {
      id: "vnd-02",
      businessName: "Aravali Natural Stones Pvt. Ltd.",
      contactPerson: "Vikramaditya Jain",
      phone: "+91 98281 77310",
      whatsapp: "+91 98281 77310",
      email: "desk@aravalistones.com",
      city: "Udaipur, Rajasthan",
      yardAddress: "NH-8 Marble Mandi, Sukher, Udaipur",
      gstVerified: true,
      yearsInBusiness: 16,
      minOrderSqFt: 250,
    },
  },
  {
    id: "makrana-albeta-pure",
    name: "Makrana Albeta Classic",
    origin: "Makrana, Rajasthan",
    categoryId: "flooring-marble",
    applications: ["Floor", "Kitchen", "Stairs"],
    finish: "Polished",
    thickness: "18 mm",
    pricePerSqFt: 245,
    availableSqFt: 48500,
    unlockFee: 99,
    image: "/images/hero-marble.jpg",
    description:
      "98% calcium carbonate heritage Indian marble that stays naturally cool and never yellows over decades. Best for home flooring and pooja rooms.",
    vendor: {
      id: "vnd-03",
      businessName: "Sangemarmar Heritage Depot",
      contactPerson: "Imran Qureshi",
      phone: "+91 94140 61890",
      whatsapp: "+91 94140 61890",
      email: "orders@sangemarmardepot.in",
      city: "Makrana, Rajasthan",
      yardAddress: "Borawar Road, Near Railway Crossing, Makrana",
      gstVerified: true,
      yearsInBusiness: 29,
      minOrderSqFt: 400,
    },
  },
  {
    id: "nero-marquina-gold",
    name: "Nero Marquina Noir",
    origin: "Markina, Spain (Imported Lot)",
    categoryId: "dark-statement",
    applications: ["Kitchen", "Stairs", "Wall"],
    finish: "Leather",
    thickness: "20 mm",
    pricePerSqFt: 490,
    availableSqFt: 9600,
    unlockFee: 149,
    image: "/images/editorial-nero.jpg",
    description:
      "Deep charcoal-black stone cut with sharp white lightning veins. Leather-finished for stain resistance on kitchen counters and stair treads.",
    vendor: {
      id: "vnd-04",
      businessName: "Deccan Exotics & Slabs",
      contactPerson: "Sandeep Reddy",
      phone: "+91 98490 33219",
      whatsapp: "+91 98490 33219",
      email: "hello@deccanexotics.in",
      city: "Hyderabad, Telangana",
      yardAddress: "Survey 118, Kompally Stone Park, Hyderabad",
      gstVerified: true,
      yearsInBusiness: 14,
      minOrderSqFt: 200,
    },
  },
  {
    id: "bianco-carrara-c",
    name: "Bianco Carrara Grade-C",
    origin: "Tuscany, Italy",
    categoryId: "flooring-marble",
    applications: ["Floor", "Kitchen"],
    finish: "Polished",
    thickness: "18 mm",
    pricePerSqFt: 410,
    availableSqFt: 31000,
    unlockFee: 149,
    image: "/images/hero-marble.jpg",
    description:
      "Soft dove-grey feathery veining on a luminous white ground. Widely specified for seamless residential floors and kitchen backsplashes.",
    vendor: {
      id: "vnd-05",
      businessName: "WestCoast Marble Impex",
      contactPerson: "Rohan Mehta",
      phone: "+91 98201 55402",
      whatsapp: "+91 98201 55402",
      email: "rohan@westcoastmarble.in",
      city: "Silvassa / Mumbai",
      yardAddress: "Gala 9, Naroli Stone Complex, Silvassa",
      gstVerified: true,
      yearsInBusiness: 19,
      minOrderSqFt: 350,
    },
  },
  {
    id: "italian-botticino-classico",
    name: "Botticino Classico Stepper",
    origin: "Brescia, Italy",
    categoryId: "staircase-slabs",
    applications: ["Stairs", "Floor"],
    finish: "Brushed",
    thickness: "20 mm",
    pricePerSqFt: 365,
    availableSqFt: 18400,
    unlockFee: 149,
    image: "/images/banner-stairs.jpg",
    description:
      "Creamy almond-toned marble with subtle golden threads and high compressive strength — cut specifically for heavy-traffic staircases.",
    vendor: {
      id: "vnd-06",
      businessName: "Kishangarh Stone Exchange",
      contactPerson: "Harshvardhan Garg",
      phone: "+91 98292 10944",
      whatsapp: "+91 98292 10944",
      email: "contact@ksexchange.in",
      city: "Kishangarh, Rajasthan",
      yardAddress: "Plot 107, Marble City Extension, Kishangarh",
      gstVerified: true,
      yearsInBusiness: 12,
      minOrderSqFt: 250,
    },
  },
];
