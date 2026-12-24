/**
 * STON — site content.
 * Copy sourced from the STON reference site (ston-website-sigma.vercel.app).
 * Sections import from here so copy lives in one place.
 */

export const BRAND = {
  name: "STON",
  tagline: "Smart Stone Decisions",
  heroEyebrow: "Verified natural stone",
  heroTitle: "Natural stone, the way it deserves to be seen.",
  heroCta: "Enter the Gallery",
  intro: "Every slab has a story older than the room it will sit in.",
  footerTagline: "Sourced across continents. Delivered across India.",
  copyright: "© 2026 STON Summit. All rights reserved.",
  whatsapp: "https://wa.me/",
  phone: "tel:",
};

/**
 * Feature switches. Services (Find My Stone, Verification, Project Plan) and
 * the plans / credits are a hidden feature for now — flip to true to show the
 * Services section and its nav link again.
 */
export const FEATURES = {
  services: false,
};

export const NAV_LINKS = [
  { label: "About Us", href: "#story" },
  { label: "Shop", href: "#shop" },
  { label: "Collection", href: "#collection" },
  { label: "Visualize It", href: "#visualize" },
  ...(FEATURES.services ? [{ label: "Services", href: "#services" }] : []),
  { label: "Vendor Space", href: "#vendors" },
  { label: "Blog", href: "#journal" },
];

export const STORY = {
  eyebrow: "Our story",
  title: "Built for the moment you choose the stone.",
  body: [
    "STON began because good projects kept stalling over the same things — the wrong slab, the wrong vendor, or no way to see the stone before it arrived on site.",
    "So we built a verified sourcing network, honest pricing you can check, and a showroom that comes to you. Curate online. Finalise in person.",
  ],
  images: {
    primary: "/images/ston/about-owner-4.jpg",
    yard: "/images/ston/about-owner-2.jpg",
    expert: "/images/ston/about-owner-5.jpg",
  },
  imageAlts: {
    primary: "A STON stone gallery with slabs on display",
    yard: "Inside a STON verified stone yard, slabs arranged for selection",
    expert: "A STON stone expert guiding a client through slab options",
  },
};

export const HEADLINE_STATS = [
  { value: 13, suffix: "", label: "Hub cities" },
  { value: 420, suffix: "+", label: "Verified vendors" },
  { value: 48, suffix: " min", label: "Avg. enquiry response" },
  { value: 4.8, suffix: "★", decimals: 1, label: "Vendor rating" },
];

export const MARQUEE_WORDS = ["Curate online", "Finalise in person"];

export const HOW_IT_WORKS = {
  eyebrow: "How it works",
  title: "Select, reserve, then see it for real.",
  steps: [
    {
      no: "01",
      title: "Discover with direction",
      body: "Explore verified natural stones across vendors and prices — filter by stone, space, city and budget.",
      image: "/images/ston/how-shot-filters.jpg",
      alt: "Filtering the STON collection by stone, space, city and budget",
    },
    {
      no: "02",
      title: "Visualise, compare and share",
      body: "Build a personal selection, see stones in your own room, compare lots side by side and decide together.",
      image: "/images/ston/how-shot-visualise.jpg",
      alt: "Visualising stone in a living room",
      extra: [
        {
          image: "/images/ston/how-shot-compare.jpg",
          alt: "Comparing two lots side by side",
        },
        {
          image: "/images/ston/how-shot-share.jpg",
          alt: "Sharing a selection as a link or PDF",
        },
      ],
    },
    {
      no: "03",
      title: "Finalise with confidence",
      body: "Reserve lots, get help from STON experts, and inspect the material in person at the vendor's stockyard.",
      image: "/images/ston/explore-hub-showroom.jpg",
      alt: "A visitor inspecting stone slabs in a gallery",
    },
  ],
};

export const DESIGNERS_CHOICE = {
  eyebrow: "Designer's choice",
  title: "Trending now, preferred by the world's leading designers.",
  body: "Premium lots, each one inspected by our team before it reaches the gallery.",
  cta: "View all designer's choices",
};

export const LOT_DEFINITION =
  "A lot is a batch of slabs cut from the same block — buy within a lot and every slab matches.";

/** Shop rails — product shelves placed through the page. */
export const SHOP = {
  arrivals: {
    eyebrow: "Shop the stones",
    title: "New arrivals, ready to reserve.",
    accentWords: [2, 3, 4],
    body: "Premium lots, each one inspected by our team before it reaches the gallery. Reserve any lot for 48 hours — no advance payment.",
    giant: "New arrivals",
    rails: {
      arrivals: { label: "New arrivals", note: "Latest lots in the gallery" },
      value: { label: "Best value", note: "Under ₹400 / sq.ft" },
    },
  },
  spaces: {
    eyebrow: "Shop by space",
    title: "The right stone for every room.",
    accentWords: [5, 6],
    body: "Kitchen islands, grand staircases, seamless floors and statement walls — lots chosen for how they perform where they will live.",
    giant: "By space",
    tabs: [
      { app: "Kitchen", label: "Kitchens", note: "Dense, stain-resistant slabs for islands and worktops" },
      { app: "Floor", label: "Floors", note: "Large-format lots for seamless living spaces" },
      { app: "Stairs", label: "Staircases", note: "High-strength stone for treads and risers" },
      { app: "Wall", label: "Walls & features", note: "Statement veining for feature walls and bars" },
    ],
  },
  origins: {
    eyebrow: "Shop by origin",
    title: "From the world's quarries to your door.",
    accentWords: [3, 4],
    body: "Sourced across continents. Delivered across India.",
    giant: "Origins",
    rails: {
      imported: { label: "Imported marble", note: "Italy, Spain, Turkey & beyond" },
      indian: { label: "Indian classics", note: "From Rajasthan & Gujarat" },
      exotic: { label: "Exotic & statement", note: "Onyx, breccia and dramatic veining" },
    },
  },
  viewLot: "View lot",
  browseAll: "Browse all lots",
} as const;

export const VISUALIZE = {
  eyebrow: "Visualize it",
  title: "Be sure of your space's overall aesthetics, before you invest.",
  body: "Upload a photo of your room, apply stone to as many surfaces as you like — the floor in one stone, the wall in another — and preview STON stones together in a single render.",
  ctas: ["Upload your photo", "Find them for me"],
  rooms: ["Living", "Kitchen", "Bathroom", "Bedroom", "Worship", "Dining"],
};

export const GALLERY = {
  eyebrow: "Explore",
  title: "Step inside the collection.",
  body: "Browse by material, see each stone large, and reserve a lot.",
  cta: "View all collection",
};

export const SERVICES = {
  eyebrow: "Services",
  title: "Choose how you'd like to begin.",
  core: [
    {
      name: "Find My Stone",
      price: "Free",
      strike: "₹499",
      body: "Share a photo of a stone you love and STON traces it across the market for you.",
      cta: "Share a photo",
    },
    {
      name: "STON Verification",
      price: "First review free",
      strike: "",
      note: "Additional reviews ₹499 each",
      body: "Our experts review a chosen stone's quality and price, and give you a written note.",
      cta: "Request verification",
    },
    {
      name: "STON Project Plan",
      price: "₹15,000",
      strike: "₹25,000",
      note: "Launch price",
      body: "A guided market tour, price verification and sourcing for every area of your project. Save at least 10× our fees — guaranteed.",
      cta: "Start my plan",
      featured: true,
    },
  ],
  plans: [
    {
      name: "Welcome",
      price: "Free",
      strike: "₹499",
      badge: "Most chosen",
      features: [
        "Hold 1 lot for 48 hrs",
        "5 render credits",
        "Vendor details on reservation",
      ],
      cta: "Start free",
    },
    {
      name: "Plus",
      price: "₹999",
      strike: "",
      badge: "Most popular",
      features: [
        "Hold 6 lots for 48 hrs",
        "Vendor details for every lot",
        "More render credits",
        "1 video call with a specialist",
      ],
      cta: "Choose Plus",
      featured: true,
    },
    {
      name: "Guided",
      price: "₹4,999",
      strike: "",
      badge: "White-glove",
      features: [
        "Hold 10 lots for 72 hrs",
        "Vendor details for every lot",
        "Most render credits",
        "Guided tour + video call",
      ],
      cta: "Go guided",
    },
  ],
  credits: [
    { qty: 5, price: "₹199", badge: "Best value" },
    { qty: 15, price: "₹499", badge: "" },
    { qty: 40, price: "₹999", badge: "" },
  ],
  creditNote: "1 credit = 1 extra surface rendered.",
  // Hidden with the Services section (see FEATURES.services).
};

export const VENDORS = {
  eyebrow: "For vendors",
  title: "Showcase your stone to buyers who value it.",
  body: "List your stone and reach homeowners, architects and designers who are ready to choose.",
  cta: "Explore Vendor Space",
  image: "/images/ston/vendor-showroom.jpg",
  imageAlt: "A STON vendor's stone showroom, slabs displayed for buyers",
  networkTitle: "Our network",
  networkBody: "The vendors and locations we work with, across India and beyond.",
  stats: [
    { value: 13, suffix: "", label: "Vendor locations" },
    { value: 420, suffix: "+", label: "Verified vendors" },
    { value: 48, suffix: " min", label: "Avg. enquiry response" },
    { value: 4.8, suffix: "★", decimals: 1, label: "Vendor rating" },
  ],
  /** Hub cities (stone trade hubs). Coordinates are % positions on the India map art. */
  hubs: [
    { city: "Kishangarh", x: 33, y: 36 },
    { city: "Makrana", x: 32, y: 33 },
    { city: "Udaipur", x: 29, y: 43 },
    { city: "Jaipur", x: 36, y: 33 },
    { city: "Delhi NCR", x: 39, y: 25 },
    { city: "Ahmedabad", x: 25, y: 47 },
    { city: "Silvassa", x: 25, y: 56 },
    { city: "Mumbai", x: 25, y: 60 },
    { city: "Pune", x: 28, y: 63 },
    { city: "Hyderabad", x: 41, y: 64 },
    { city: "Bengaluru", x: 38, y: 78 },
    { city: "Chennai", x: 45, y: 78 },
    { city: "Kolkata", x: 68, y: 46 },
  ],
};

export const TEAM = {
  eyebrow: "The people behind it",
  title: "The people behind it.",
  members: [
    {
      name: "Munish Goel",
      role: "Founder",
      focus: "Vision & strategic coordination",
      image: "/images/ston/team-munish.jpg",
    },
    {
      name: "Saurabh Anand",
      role: "Relationships & trust",
      focus: "Building relationships & trust",
      image: "/images/ston/team-saurabh.jpg",
    },
    {
      name: "Jashwant Chauhan",
      role: "People & operations",
      focus:
        "People & operational excellence — 15+ years of global transformation experience and Six Sigma discipline.",
      image: "/images/ston/team-jashwant.jpg",
    },
    {
      name: "Reno K Subramaniam",
      role: "Content & creative technology",
      focus:
        "Content strategy & creative technology — 23+ years across education, design and creative technology.",
      image: "/images/ston/team-reno.jpg",
    },
  ],
};

export const JOURNAL = {
  eyebrow: "Journal",
  title: "Know your stone.",
  body: "Guides on choosing, caring for and specifying natural stone.",
  cta: "Browse all 100+ articles",
  articles: [
    {
      title: "Marble, granite or quartzite? Choosing for a kitchen that's used every day",
      tag: "Buying guide",
      image: "/images/marble-kitchen.jpg",
    },
    {
      title: "What “bookmatched” really means — and when it's worth it",
      tag: "Know-how",
      image: "/images/arrival-statuario-vanity.jpg",
    },
    {
      title: "Honed, polished or leathered: finishes for stairs and floors",
      tag: "Finishes",
      image: "/images/banner-stairs.jpg",
    },
  ],
};

export const SUPPORT = {
  eyebrow: "We're here to help",
  title: "Talk to a STON expert.",
  live: "Online now — avg. reply in minutes",
  ctas: ["Call us", "WhatsApp us"],
  stats: [
    { value: "48hr", label: "Support window" },
    { value: "13", label: "Hub cities" },
    { value: "9–9", label: "Every day" },
  ],
  projectTypes: [
    "Villa",
    "Apartment or flat",
    "Penthouse",
    "Farmhouse",
    "Independent house",
    "Renovation",
    "Office",
    "Retail",
    "Hotel or resort",
    "Restaurant or café",
    "Healthcare",
    "Educational",
    "Religious or heritage",
    "Other",
  ],
};

export const FAQS = [
  {
    q: "What is a “lot”?",
    a: LOT_DEFINITION,
  },
  {
    q: "Is every stone on STON verified?",
    a: "Yes. Every lot in the gallery comes from a verified vendor and is inspected by our team for thickness, finish and vein continuity before it is listed.",
  },
  {
    q: "Do I have to pay to reserve a lot?",
    a: "No. Reserving holds the lot for 48 hours and no advance payment is collected at that step. A STON expert connects you with the vendor and arranges your visit.",
  },
  {
    q: "Can I see the stone in my own room before I buy?",
    a: "Yes. With Visualize It you upload a photo of your space, apply stone to one or more surfaces, and preview the result in a single render.",
  },
  {
    q: "Can I inspect the slabs in person?",
    a: "Always. We curate online so you can finalise in person — your expert arranges a visit or inspection at the vendor's stockyard in any of our 13 hub cities.",
  },
  {
    q: "Do you deliver outside the vendor's city?",
    a: "Yes. STON sources across continents and delivers across India, with vendors coordinating insured transport and crating to your site.",
  },
];

export const FOOTER_LINKS = [
  {
    title: "Explore",
    links: [
      { label: "Shop", href: "#shop" },
      { label: "The Collection", href: "#collection" },
      { label: "Our Network", href: "#vendors" },
      { label: "Visualize It", href: "#visualize" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Vendor Space", href: "#vendors" },
      { label: "Blog", href: "#journal" },
      { label: "Contact", href: "#contact" },
      { label: "Refer Us", href: "#contact" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Sign in", href: "#account" },
      { label: "Saved", href: "#collection" },
      { label: "Reserved", href: "#collection" },
    ],
  },
];

/** "Why STON" — audience tabs (structure inspired by the client's Materialogue reference). */
export const WHY_STON = {
  eyebrow: "Why STON",
  title: "Smart stone decisions, for everyone at the table.",
  body: "Whether it's your own home, a client's project or your stockyard — STON takes the guesswork out of natural stone.",
  audiences: [
    {
      id: "homeowners",
      label: "Homeowners",
      benefits: [
        { title: "Discover", sub: "With direction", body: "Explore verified natural stones across vendors and prices — filtered by stone, space, city and budget." },
        { title: "Visualise", sub: "Before you invest", body: "Upload a photo of your room and preview STON stones on every surface in a single render." },
        { title: "Reserve", sub: "No advance payment", body: "Hold a lot for 48 hours while a STON expert connects you with the vendor." },
        { title: "Inspect", sub: "In person", body: "Finalise at the vendor's stockyard, with your expert arranging the visit." },
      ],
    },
    {
      id: "designers",
      label: "Architects & Designers",
      benefits: [
        { title: "Match", sub: "Within a lot", body: "A lot is a batch of slabs cut from the same block — buy within a lot and every slab matches." },
        { title: "Compare", sub: "Side by side", body: "Compare lots side by side, then share a selection with your client as a link or PDF." },
        { title: "Verify", sub: "Every lot inspected", body: "Every lot comes from a verified vendor and is inspected by our team before it reaches the gallery." },
        { title: "Visualise", sub: "For your client", body: "Apply stone to a photo of the space — the floor in one stone, the wall in another — in a single render." },
      ],
    },
    {
      id: "vendors",
      label: "Vendors",
      benefits: [
        { title: "Showcase", sub: "Your stone, large", body: "Present every lot the way it deserves to be seen, in a gallery built for natural stone." },
        { title: "Reach", sub: "Buyers who value it", body: "Connect with homeowners, architects and designers who are ready to choose." },
        { title: "Join", sub: "A verified network", body: "Stand alongside 420+ verified vendors across 13 locations." },
        { title: "Respond", sub: "To real enquiries", body: "Reservations arrive with a STON expert already connected to the buyer." },
      ],
    },
  ],
};

/** Room photos with stone hotspots ("stone in the space"). Positions are % of the image. */
export const SPACES = [
  {
    room: "Kitchen",
    image: "/images/hero-marble.jpg",
    alt: "A bright kitchen with a white marble waterfall island",
    hotspot: { x: 47, y: 62 },
    stone: "Italian Statuario Venato",
    finish: "Polished · 18 mm",
    listingId: "statuario-venato",
  },
  {
    room: "Staircase",
    image: "/images/banner-stairs.jpg",
    alt: "A staircase clad in natural stone",
    hotspot: { x: 50, y: 55 },
    stone: "Botticino Classico Stepper",
    finish: "Brushed · 20 mm",
    listingId: "italian-botticino-classico",
  },
  {
    room: "Feature wall",
    image: "/images/editorial-nero.jpg",
    alt: "A black marble surface with white veining",
    hotspot: { x: 55, y: 45 },
    stone: "Nero Marquina Noir",
    finish: "Leather · 20 mm",
    listingId: "nero-marquina-gold",
  },
];

/** Section ids on the home page — links to these resolve to "/#id" from other pages. */
export const HOME_SECTION_IDS = [
  "story",
  "shop",
  "shop-spaces",
  "shop-origins",
  "how",
  "collection",
  "gallery",
  "visualize",
  "services",
  "why",
  "vendors",
  "team",
  "journal",
  "faq",
  "contact",
];

/** Product (lot) page copy. Facts about each lot come from src/data/marbles.ts. */
export const PRODUCT = {
  viewer: {
    tabs: { slab: "3D slab", close: "Close-up", space: "In a space" },
    hint: "Drag to turn the slab",
    zoomHint: "Move to zoom",
  },
  estimator: {
    title: "Estimate your stone",
    area: "Area to cover",
    wastage: "Add 10% for cuts and wastage",
    total: "Estimated stone cost",
    note: "Estimate for the stone only, at the listed lot price. Cutting, transport and installation are not included.",
    belowMin: (min: number) => `The vendor's minimum order is ${min.toLocaleString("en-IN")} sq.ft.`,
    overStock: (stock: number) =>
      `This lot holds ${stock.toLocaleString("en-IN")} sq.ft — your expert can find a matching lot for the rest.`,
  },
  assurances: [
    { title: "Inspected by STON", body: "Checked for thickness, finish and vein continuity before it was listed." },
    { title: "Free 48-hour hold", body: "Reserve now. No advance payment is collected at this step." },
    { title: "See it in person", body: "Your expert arranges a visit to the vendor's stockyard." },
  ],
  closeUp: {
    eyebrow: "Up close",
    title: "Every vein, before you commit.",
    body: "A lot is cut from one block, so the slabs you reserve carry this same character from the first to the last.",
  },
  specs: {
    eyebrow: "Specification",
    title: "The lot, in detail.",
  },
  finishes: {
    Polished:
      "A high-gloss face that deepens the colour and makes every vein read. Seal kitchen tops and wipe spills promptly.",
    Honed:
      "Smooth and matte, with no mirror reflection. Softer underfoot, less slippery than polished, and etching shows less.",
    Leather:
      "A soft, textured sheen that feels good to the touch and hides fingerprints, water spots and etching well.",
    Brushed:
      "A gently worn, textured surface with an aged look and good grip — suited to steps and busy floors.",
  },
  spaces: {
    eyebrow: "Where it works",
    title: "Made for the rooms you're planning.",
    items: {
      Kitchen: { label: "Kitchen", body: "Countertops, islands and backsplashes.", image: "/images/hero-marble.jpg" },
      Floor: { label: "Floors", body: "Living rooms, halls and lobbies.", image: "/images/arrival-makrana-albeta.jpg" },
      Stairs: { label: "Staircases", body: "Treads, risers and landings.", image: "/images/banner-stairs.jpg" },
      Wall: { label: "Walls & features", body: "Feature walls, cladding and vanities.", image: "/images/arrival-statuario-vanity.jpg" },
    },
  },
  journey: {
    eyebrow: "From quarry to site",
    title: "How this lot reaches you.",
    steps: [
      { title: "Reserve the lot", body: "Hold it for 48 hours. No advance payment is collected at this step." },
      { title: "Meet your expert", body: "A STON expert connects you with the vendor and shares their details." },
      { title: "Inspect at the yard", body: "See the actual slabs at the vendor's stockyard before you decide." },
      { title: "Finalise and deliver", body: "Vendors coordinate insured transport and crating to your site, anywhere in India." },
    ],
  },
  vendor: {
    eyebrow: "The vendor",
    locked: "Vendor name and contact details are shared once you reserve.",
  },
  faq: { eyebrow: "Before you reserve", title: "Good to know." },
  related: {
    eyebrow: "You may also like",
    title: "More lots in this spirit.",
    body: "Picked for the same rooms, a similar look and a similar price.",
  },
  next: "Next lot",
};
