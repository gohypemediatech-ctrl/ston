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
  /** Close-up face of the stone (product shot used on cards and rails). */
  swatch: string;
  /** Optional "in a space" photo shown on hover in the shop rails. */
  room?: string;
  /** Where the block was quarried — drives the "Imported" / "Indian" rails. */
  source: "Imported" | "Indian";
  /** Shown in the "New arrivals" rail. */
  isNew?: boolean;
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

/** The original six featured lots. */
const FEATURED_LISTINGS: MarbleListing[] = [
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
    swatch: "/images/ston/swatches/statuario-venato.jpg",
    source: "Imported",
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
    swatch: "/images/ston/swatches/roman-travertine-beige.jpg",
    source: "Imported",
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
    swatch: "/images/ston/swatches/makrana-albeta-pure.jpg",
    source: "Indian",
    room: "/images/arrival-makrana-albeta.jpg",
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
    swatch: "/images/ston/swatches/nero-marquina-gold.jpg",
    source: "Imported",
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
    swatch: "/images/ston/swatches/bianco-carrara-c.jpg",
    source: "Imported",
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
    swatch: "/images/ston/swatches/italian-botticino-classico.jpg",
    source: "Imported",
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

const vendor = (id: string): VendorDetails => {
  const found = FEATURED_LISTINGS.find((l) => l.vendor.id === id)?.vendor;
  if (!found) throw new Error(`Unknown vendor ${id}`);
  return found;
};

/**
 * SAMPLE CATALOGUE — placeholder lots that fill the shop rails until the live
 * inventory is connected. Stone names are real varieties; prices, stock and
 * vendor assignments are illustrative and must be replaced with real data.
 * Swatches are rendered from the site's procedural marble shader.
 */
const SAMPLE_LISTINGS: MarbleListing[] = [
  {
    id: "calacatta-gold",
    name: "Calacatta Gold Bookmatched",
    origin: "Carrara, Italy",
    categoryId: "quarry-terrace-lots",
    applications: ["Kitchen", "Wall"],
    finish: "Polished",
    thickness: "18 mm",
    pricePerSqFt: 1150,
    availableSqFt: 6400,
    unlockFee: 199,
    image: "/images/ston/swatches/calacatta-gold.jpg",
    swatch: "/images/ston/swatches/calacatta-gold.jpg",
    room: "/images/arrival-statuario-vanity.jpg",
    source: "Imported",
    isNew: true,
    description:
      "Bold gold-and-grey veins across a warm white ground, cut in bookmatched pairs for statement kitchen islands and feature walls.",
    vendor: vendor("vnd-01"),
  },
  {
    id: "crema-marfil-select",
    name: "Crema Marfil Select",
    origin: "Alicante, Spain",
    categoryId: "flooring-marble",
    applications: ["Floor", "Stairs", "Wall"],
    finish: "Polished",
    thickness: "18 mm",
    pricePerSqFt: 420,
    availableSqFt: 26500,
    unlockFee: 149,
    image: "/images/ston/swatches/crema-marfil-select.jpg",
    swatch: "/images/ston/swatches/crema-marfil-select.jpg",
    room: "/images/banner-stairs.jpg",
    source: "Imported",
    description:
      "Even, creamy-beige marble with faint tonal veining — a calm, consistent choice for large floors and grand staircases.",
    vendor: vendor("vnd-05"),
  },
  {
    id: "emperador-dark",
    name: "Emperador Dark",
    origin: "Murcia, Spain",
    categoryId: "dark-statement",
    applications: ["Wall", "Kitchen", "Stairs"],
    finish: "Polished",
    thickness: "18 mm",
    pricePerSqFt: 460,
    availableSqFt: 11200,
    unlockFee: 149,
    image: "/images/ston/swatches/emperador-dark.jpg",
    swatch: "/images/ston/swatches/emperador-dark.jpg",
    source: "Imported",
    isNew: true,
    description:
      "Rich chocolate-brown marble threaded with fine golden-white veins — warm and dramatic on feature walls, bar fronts and vanities.",
    vendor: vendor("vnd-05"),
  },
  {
    id: "rosso-levanto",
    name: "Rosso Levanto",
    origin: "Liguria, Italy",
    categoryId: "dark-statement",
    applications: ["Wall"],
    finish: "Polished",
    thickness: "20 mm",
    pricePerSqFt: 780,
    availableSqFt: 5600,
    unlockFee: 199,
    image: "/images/ston/swatches/rosso-levanto.jpg",
    swatch: "/images/ston/swatches/rosso-levanto.jpg",
    source: "Imported",
    isNew: true,
    description:
      "Deep wine-red breccia veined in white and green — an exotic statement for feature walls, fireplaces and bar counters.",
    vendor: vendor("vnd-04"),
  },
  {
    id: "silver-travertine",
    name: "Silver Travertine",
    origin: "Denizli, Turkey",
    categoryId: "roman-travertine",
    applications: ["Floor", "Wall", "Stairs"],
    finish: "Honed",
    thickness: "20 mm",
    pricePerSqFt: 380,
    availableSqFt: 19800,
    unlockFee: 149,
    image: "/images/ston/swatches/silver-travertine.jpg",
    swatch: "/images/ston/swatches/silver-travertine.jpg",
    room: "/images/marble-travertine.jpg",
    source: "Imported",
    isNew: true,
    description:
      "Cool silver-grey travertine with natural linear banding, honed to a soft matte finish for floors, facades and steps.",
    vendor: vendor("vnd-02"),
  },
  {
    id: "honey-onyx",
    name: "Honey Onyx",
    origin: "Iran (Imported Lot)",
    categoryId: "emerald-green-onyx",
    applications: ["Wall"],
    finish: "Polished",
    thickness: "20 mm",
    pricePerSqFt: 1350,
    availableSqFt: 3900,
    unlockFee: 199,
    image: "/images/ston/swatches/honey-onyx.jpg",
    swatch: "/images/ston/swatches/honey-onyx.jpg",
    room: "/images/marble-travertine.jpg",
    source: "Imported",
    isNew: true,
    description:
      "Translucent amber onyx with flowing honey-gold bands — made to be backlit on bar fronts, reception desks and feature walls.",
    vendor: vendor("vnd-04"),
  },
  {
    id: "pietra-grey",
    name: "Pietra Grey",
    origin: "Iran (Imported Lot)",
    categoryId: "dark-statement",
    applications: ["Kitchen", "Wall", "Floor"],
    finish: "Leather",
    thickness: "20 mm",
    pricePerSqFt: 350,
    availableSqFt: 14600,
    unlockFee: 149,
    image: "/images/ston/swatches/pietra-grey.jpg",
    swatch: "/images/ston/swatches/pietra-grey.jpg",
    room: "/images/editorial-nero.jpg",
    source: "Imported",
    isNew: true,
    description:
      "Charcoal-grey marble with crisp white veins, leather-finished to hide fingerprints on kitchen counters and stair treads.",
    vendor: vendor("vnd-06"),
  },
  {
    id: "emerald-green-onyx",
    name: "Emerald Green Onyx",
    origin: "Baluchistan (Imported Lot)",
    categoryId: "emerald-green-onyx",
    applications: ["Wall"],
    finish: "Polished",
    thickness: "20 mm",
    pricePerSqFt: 890,
    availableSqFt: 8400,
    unlockFee: 199,
    image: "/images/editorial-green-onyx.jpg",
    swatch: "/images/ston/swatches/emerald-green-onyx.jpg",
    source: "Imported",
    isNew: true,
    description:
      "Translucent emerald onyx with gold-flecked banding — for statement walls, bars and backlit features.",
    vendor: vendor("vnd-04"),
  },
  {
    id: "udaipur-green",
    name: "Udaipur Green",
    origin: "Udaipur, Rajasthan",
    categoryId: "flooring-marble",
    applications: ["Wall", "Floor", "Kitchen"],
    finish: "Polished",
    thickness: "18 mm",
    pricePerSqFt: 180,
    availableSqFt: 34000,
    unlockFee: 99,
    image: "/images/ston/swatches/udaipur-green.jpg",
    swatch: "/images/ston/swatches/udaipur-green.jpg",
    room: "/images/editorial-green-onyx.jpg",
    source: "Indian",
    isNew: true,
    description:
      "Deep forest-green Indian marble with soft white veins — a classic for temple floors, bathrooms and kitchen backsplashes.",
    vendor: vendor("vnd-02"),
  },
  {
    id: "kota-blue",
    name: "Kota Blue Stone",
    origin: "Kota, Rajasthan",
    categoryId: "staircase-slabs",
    applications: ["Floor", "Stairs"],
    finish: "Honed",
    thickness: "25 mm",
    pricePerSqFt: 65,
    availableSqFt: 120000,
    unlockFee: 99,
    image: "/images/ston/swatches/kota-blue.jpg",
    swatch: "/images/ston/swatches/kota-blue.jpg",
    source: "Indian",
    description:
      "Dense blue-grey limestone that stays cool underfoot and resists wear — honed for verandas, stairs and high-traffic floors.",
    vendor: vendor("vnd-02"),
  },
  {
    id: "jaisalmer-yellow",
    name: "Jaisalmer Yellow",
    origin: "Jaisalmer, Rajasthan",
    categoryId: "roman-travertine",
    applications: ["Wall", "Floor"],
    finish: "Honed",
    thickness: "20 mm",
    pricePerSqFt: 95,
    availableSqFt: 42000,
    unlockFee: 99,
    image: "/images/ston/swatches/jaisalmer-yellow.jpg",
    swatch: "/images/ston/swatches/jaisalmer-yellow.jpg",
    room: "/images/marble-travertine.jpg",
    source: "Indian",
    description:
      "Golden-yellow limestone flecked with natural fossils — the warm stone of Rajasthan's havelis, for facades, courtyards and feature walls.",
    vendor: vendor("vnd-03"),
  },
  {
    id: "ambaji-white",
    name: "Ambaji White",
    origin: "Ambaji, Gujarat",
    categoryId: "makrana-raw-blocks",
    applications: ["Floor", "Wall"],
    finish: "Polished",
    thickness: "18 mm",
    pricePerSqFt: 140,
    availableSqFt: 56000,
    unlockFee: 99,
    image: "/images/ston/swatches/ambaji-white.jpg",
    swatch: "/images/ston/swatches/ambaji-white.jpg",
    room: "/images/arrival-makrana-albeta.jpg",
    source: "Indian",
    description:
      "Soft white Indian marble with faint grey clouding — a bright, affordable choice for large residential floors.",
    vendor: vendor("vnd-03"),
  },
  {
    id: "babarmal-pink",
    name: "Babarmal Pink",
    origin: "Babarmal, Rajasthan",
    categoryId: "makrana-raw-blocks",
    applications: ["Floor", "Wall"],
    finish: "Polished",
    thickness: "18 mm",
    pricePerSqFt: 110,
    availableSqFt: 27500,
    unlockFee: 99,
    image: "/images/ston/swatches/babarmal-pink.jpg",
    swatch: "/images/ston/swatches/babarmal-pink.jpg",
    source: "Indian",
    isNew: true,
    description:
      "Blush-pink Indian marble with gentle cream veins — long used in Rajasthan's palaces, lovely on floors and in pooja rooms.",
    vendor: vendor("vnd-03"),
  },
];

/** Every lot in the gallery: the six featured lots first, then the sample catalogue. */
export const MARBLE_LISTINGS: MarbleListing[] = [...FEATURED_LISTINGS, ...SAMPLE_LISTINGS];

/** Number of lots the Collection grid shows before "Show all". */
export const FEATURED_COUNT = FEATURED_LISTINGS.length;

/* ── Lookups for the product (lot) pages ────────────────────────────── */

/** URL of a lot's product page. */
export const lotHref = (id: string) => `/stones/${id}`;

export const getListing = (id: string) => MARBLE_LISTINGS.find((l) => l.id === id);

/**
 * Lots that suit the same buyer: same category first, then shared rooms,
 * same source and a similar price.
 */
export function relatedListings(item: MarbleListing, limit = 8): MarbleListing[] {
  return MARBLE_LISTINGS.filter((l) => l.id !== item.id)
    .map((l) => {
      let score = l.categoryId === item.categoryId ? 3 : 0;
      score += l.applications.filter((a) => item.applications.includes(a)).length;
      if (l.source === item.source) score += 1;
      score +=
        (2 * Math.min(l.pricePerSqFt, item.pricePerSqFt)) /
        Math.max(l.pricePerSqFt, item.pricePerSqFt);
      return { l, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.l);
}

/** The lot after this one in the gallery order (wraps around). */
export function nextListing(item: MarbleListing): MarbleListing {
  const i = MARBLE_LISTINGS.findIndex((l) => l.id === item.id);
  return MARBLE_LISTINGS[(i + 1) % MARBLE_LISTINGS.length];
}
