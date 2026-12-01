import { products as staticProducts, categories as staticCategories } from "@/data/products";
import { getProductImage } from "@/utils/productImages";
import type {
  CarouselSlide,
  CategoryItem,
  GoogleReviewItem,
  ProductItem,
  SiteSettings,
} from "@/types/cms";

function inferCardType(product: { id: string; type: "configurable" | "contact" }): 1 | 2 | 3 | 4 | 5 | 6 {
  if (
    product.type === "contact" ||
    ["foam-board", "digital-wall-poster", "invitation-cards", "social-media-posters"].includes(product.id)
  ) {
    return 6;
  }
  if (product.id === "flex-banners") return 4;
  if (["led-clip-on-signage", "photo-frames"].includes(product.id)) return 3;
  if (["business-cards", "bill-books"].includes(product.id)) return 1;
  if (["roll-up-standee", "logo-design"].includes(product.id)) return 5;
  return 2;
}

export const DEFAULT_CATEGORIES: CategoryItem[] = staticCategories.map((cat, idx) => ({
  id: cat.id,
  name: cat.name,
  sortOrder: idx + 1,
  isActive: true,
}));

export const DEFAULT_PRODUCTS: ProductItem[] = staticProducts.map((p, idx) => ({
  ...p,
  cardType: inferCardType(p),
  imageUrl: getProductImage(p.id),
  sortOrder: idx + 1,
  isActive: true,
}));

export const DEFAULT_CAROUSEL_SLIDES: CarouselSlide[] = [
  {
    id: "slide-brochures",
    categoryTag: "Commercial Printing",
    titleWhite: "Multi-Page Brochures",
    titleRed: "& Sales Catalogs.",
    description:
      "High-impact bi-fold & tri-fold brochures, product catalogs, and corporate showcase booklets printed on premium gloss, silk, or matte paper stocks with razor-sharp color density.",
    primaryCta: "Explore Brochures",
    secondaryCta: "Request Sample Kit",
    primaryCtaLink: "#products",
    secondaryCtaLink: "#contact",
    startingPrice: "Starting ₹1,200",
    turnaround: "24-48 HR Delivery",
    specCode: "PK-BROCHURE-300",
    imageDesktopUrl: "/carousel/brochure-carousel.png",
    imageTabletUrl: "/carousel/brochure-carousel.png",
    imageMobileUrl: "/carousel/brochure-carousel.png",
    badges: [
      { icon: "FileText", title: "130 - 350 GSM", sub: "Premium Paper Stocks" },
      { icon: "Layers", title: "Precision Crease", sub: "Bi-Fold & Tri-Fold Options" },
      { icon: "Award", title: "High-Density Offset", sub: "Vibrant Pantone Colors" },
    ],
    features: ["Gloss & Matte Finish", "Custom Die-Cut Folds", "Bulk Discounting", "Digital Proofing"],
    sortOrder: 1,
    isActive: true,
  },
  {
    id: "slide-business-cards",
    categoryTag: "Corporate Identity & Distinction",
    titleWhite: "Luxury Business Cards",
    titleRed: "& Foil Certificates.",
    description:
      "Build instant prestige with velvet soft-touch business cards, metallic gold & silver foil stamping, debossed logos, and frame-ready textured official certificates.",
    primaryCta: "Shop Business Cards",
    secondaryCta: "Foil & Texture Specs",
    primaryCtaLink: "#products",
    secondaryCtaLink: "#contact",
    startingPrice: "Starting ₹750",
    turnaround: "Same-Day Dispatch",
    specCode: "PK-BIZ-CARD-2400",
    imageDesktopUrl: "/carousel/buisness-cards-certficates-carousel.png",
    imageTabletUrl: "/carousel/buisness-cards-certficates-carousel.png",
    imageMobileUrl: "/carousel/buisness-cards-certficates-carousel.png",
    badges: [
      { icon: "Zap", title: "2400 DPI Accuracy", sub: "Ultra-Sharp Text & Details" },
      { icon: "Sparkles", title: "Specialty Foiling", sub: "Gold, Silver & Spot UV" },
      { icon: "ShieldCheck", title: "350+ GSM Cardstock", sub: "FSC Certified Eco Stock" },
    ],
    features: ["Velvet Touch Finish", "Metallic Foil Accents", "Instant Proof Preview", "Corner Rounding"],
    sortOrder: 2,
    isActive: true,
  },
  {
    id: "slide-flex-banners",
    categoryTag: "Large Format Signage",
    titleWhite: "Heavy-Duty Flex Banners",
    titleRed: "Maximum Outdoor Impact.",
    description:
      "Promote events, storefronts, and outdoor campaigns with heavy-duty flex banners, star flex displays, and weather-resistant vinyl prints engineered for extreme durability.",
    primaryCta: "Browse Flex Banners",
    secondaryCta: "Custom Dimensions",
    primaryCtaLink: "#products",
    secondaryCtaLink: "#contact",
    startingPrice: "Starting ₹15 / sq.ft",
    turnaround: "Express 24-HR Print",
    specCode: "PK-FLEX-900",
    imageDesktopUrl: "/carousel/flex-banner-carousel.png",
    imageTabletUrl: "/carousel/flex-banner-carousel.png",
    imageMobileUrl: "/carousel/flex-banner-carousel.png",
    badges: [
      { icon: "Truck", title: "UV Weatherproof", sub: "Sun & Rain Resistant Inks" },
      { icon: "Layers", title: "Reinforced Hems", sub: "Heavy Brass Eyelets" },
      { icon: "Tag", title: "Star Flex Media", sub: "Ultra High-Contrast Finish" },
    ],
    features: ["Wind-Resistant Mesh", "Seamless Large Formats", "Same-Day Dispatch", "Custom Sizing"],
    sortOrder: 3,
    isActive: true,
  },
  {
    id: "slide-photo-frames",
    categoryTag: "Wall Decor & Fine Art",
    titleWhite: "Custom Photo Frames",
    titleRed: "& Gallery Canvas Prints.",
    description:
      "Transform precious memories and digital art into gallery-worthy wall decor with museum-grade canvas wraps, acrylic mounts, and solid synthetic wooden frames.",
    primaryCta: "Customize Photo Frames",
    secondaryCta: "Upload Art & Photo",
    primaryCtaLink: "#products",
    secondaryCtaLink: "#contact",
    startingPrice: "Starting ₹499",
    turnaround: "2-3 Days Crafting",
    specCode: "PK-FRAME-700",
    imageDesktopUrl: "/carousel/photo-frames-carousel.png",
    imageTabletUrl: "/carousel/photo-frames-carousel.png",
    imageMobileUrl: "/carousel/photo-frames-carousel.png",
    badges: [
      { icon: "Frame", title: "Archival Quality", sub: "100+ Year Color Retain" },
      { icon: "Award", title: "Solid Wood Moulding", sub: "Sleek Modern Frames" },
      { icon: "CheckCircle2", title: "Ready To Hang", sub: "Pre-Installed Hardware" },
    ],
    features: ["Gallery Wrapped Edges", "Non-Glare Protective Glass", "Custom Matting", "Safe Shipping"],
    sortOrder: 4,
    isActive: true,
  },
  {
    id: "slide-sm-design",
    categoryTag: "Creative & Digital Services",
    titleWhite: "Social Media Graphics",
    titleRed: "& Brand Identity Kits.",
    description:
      "Engage followers and boost ad conversions with expert social media post graphics, promo ad sets, brand style guides, and print-ready digital marketing assets.",
    primaryCta: "Order Graphic Design",
    secondaryCta: "View Design Portfolio",
    primaryCtaLink: "#products",
    secondaryCtaLink: "#contact",
    startingPrice: "Starting ₹1,999",
    turnaround: "24-Hour First Draft",
    specCode: "PK-DESIGN-800",
    imageDesktopUrl: "/carousel/sm-design-carousel.png",
    imageTabletUrl: "/carousel/sm-design-carousel.png",
    imageMobileUrl: "/carousel/sm-design-carousel.png",
    badges: [
      { icon: "Palette", title: "High Conversion", sub: "Optimized for Social Ads" },
      { icon: "FileText", title: "Vector Source Files", sub: "AI, PSD & PDF Included" },
      { icon: "Zap", title: "Rapid Revisions", sub: "Dedicated Designer Support" },
    ],
    features: ["Multi-Platform Sizes", "Print & Web Compatibility", "Brand Style Guide", "100% Ownership"],
    sortOrder: 5,
    isActive: true,
  },
  {
    id: "slide-standees",
    categoryTag: "Exhibitions & Events",
    titleWhite: "Roll-Up Standees",
    titleRed: "& Retractable Displays.",
    description:
      "Command attention at exhibitions, trade shows, and retail entryways with lightweight retractable standees, non-curl flat media, and durable aluminum base structures.",
    primaryCta: "Shop Display Standees",
    secondaryCta: "Bulk Event Rates",
    primaryCtaLink: "#products",
    secondaryCtaLink: "#contact",
    startingPrice: "Starting ₹1,450",
    turnaround: "24-Hour Production",
    specCode: "PK-STANDY-500",
    imageDesktopUrl: "/carousel/standy-caroousel.png",
    imageTabletUrl: "/carousel/standy-caroousel.png",
    imageMobileUrl: "/carousel/standy-caroousel.png",
    badges: [
      { icon: "Printer", title: "Non-Curl Media", sub: "Flat & Tear-Resistant PVC" },
      { icon: "ShieldCheck", title: "Aluminum Base", sub: "Heavy-Duty Retractable" },
      { icon: "Package", title: "Travel Carrying Bag", sub: "Padded Case Included" },
    ],
    features: ["30-Second Assembly", "Replaceable Mechanism", "Vibrant HD Color", "Portable Design"],
    sortOrder: 6,
    isActive: true,
  },
  {
    id: "slide-stickers",
    categoryTag: "Packaging & Product Labels",
    titleWhite: "Custom Vinyl Stickers",
    titleRed: "& Product Label Rolls.",
    description:
      "Elevate product packaging with precision die-cut stickers, waterproof jar & bottle labels, metallic foil seals, and barcode rolls with extra-tack adhesive.",
    primaryCta: "Shop Sticker Labels",
    secondaryCta: "Request Roll Quote",
    primaryCtaLink: "#products",
    secondaryCtaLink: "#contact",
    startingPrice: "Starting ₹250",
    turnaround: "1-2 Days Dispatch",
    specCode: "PK-STICKER-400",
    imageDesktopUrl: "/carousel/sticker-labels-carousel.png",
    imageTabletUrl: "/carousel/sticker-labels-carousel.png",
    imageMobileUrl: "/carousel/sticker-labels-carousel.png",
    badges: [
      { icon: "CheckCircle2", title: "100% Waterproof", sub: "Oil & Scratch Resistant" },
      { icon: "Sparkles", title: "Precision Die-Cut", sub: "Any Custom Shape & Size" },
      { icon: "Tag", title: "High-Tack Adhesive", sub: "Binds Glass, Box & Plastic" },
    ],
    features: ["Clear & Metallic Vinyl", "Matte & Gloss Laminates", "Sheet & Roll Formats", "Food-Safe Materials"],
    sortOrder: 7,
    isActive: true,
  },
];

export const DEFAULT_REVIEWS: GoogleReviewItem[] = [
  {
    id: "review-1",
    name: "Edward Joseph",
    initials: "EJ",
    bgColor: "#4285F4",
    rating: 5,
    comment:
      "We recently used a new fabric printing technology for our exhibition display, and the results were truly impressive. The colors and finish exceeded all our expectations.",
    reviewDate: "2 weeks ago",
    sortOrder: 1,
    isActive: true,
  },
  {
    id: "review-2",
    name: "Romuald Belwin",
    initials: "RB",
    bgColor: "#EA4335",
    rating: 5,
    comment:
      "Had a very great experience collaborating with PrintKit. Quick turnaround, professional staff, and excellent output quality for our brand catalog.",
    reviewDate: "1 month ago",
    sortOrder: 2,
    isActive: true,
  },
  {
    id: "review-3",
    name: "Tejaswini",
    initials: "T",
    bgColor: "#34A853",
    rating: 5,
    comment:
      "Lightning fast delivery! Affordable stickers with top-notch quality. I was really impressed by how accurately the Pantone spot colors matched.",
    reviewDate: "1 month ago",
    sortOrder: 3,
    isActive: true,
  },
  {
    id: "review-4",
    name: "SANAM Creation",
    initials: "SC",
    bgColor: "#FBBC05",
    rating: 5,
    comment:
      "I recently got my brand labels printed from this company, and I am extremely satisfied with the results. The waterproof matte finish is top class.",
    reviewDate: "2 months ago",
    sortOrder: 4,
    isActive: true,
  },
  {
    id: "review-5",
    name: "Arun K",
    initials: "AK",
    bgColor: "#1A73E8",
    rating: 5,
    comment:
      "Huge product range and you can get a lot of ideas for branding. Highly professional experience from start to finish. The team provides instant digital proofs.",
    reviewDate: "2 months ago",
    sortOrder: 5,
    isActive: true,
  },
  {
    id: "review-6",
    name: "Kavi Raj",
    initials: "KR",
    bgColor: "#0F9D58",
    rating: 5,
    comment:
      "Very professional and high quality digital printing service. Impressed by the speed of printing multiple flyers, standees, and rigid packaging boxes.",
    reviewDate: "3 months ago",
    sortOrder: 6,
    isActive: true,
  },
  {
    id: "review-7",
    name: "Rajesh Kumar",
    initials: "RK",
    bgColor: "#8E24AA",
    rating: 5,
    comment:
      "Ordered 500 Velvet Touch Business Cards with Gold Foil. The 2400 DPI text accuracy is mind-blowing! Delivered right on time for our corporate summit.",
    reviewDate: "3 months ago",
    sortOrder: 7,
    isActive: true,
  },
  {
    id: "review-8",
    name: "Ananya Mishra",
    initials: "AM",
    bgColor: "#E91E63",
    rating: 5,
    comment:
      "Our retail launch needed 10 heavy-duty flex banners and 4 roll-up standees urgently. PrintKit printed and shipped everything within 24 hours. Fantastic work!",
    reviewDate: "4 months ago",
    sortOrder: 8,
    isActive: true,
  },
];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  businessName: "PrintKit",
  tagline: "Quality in Print. Precision in Design.",
  phone: "+91 93619 15818",
  whatsappNumber: "919361915818",
  email: "printkit.in@gmail.com",
  address: "PrintKit Industrial Complex, Plot #42, Print Hub Tech Park, India.",
  workingHours: "Monday to Saturday: 9:00 AM – 8:00 PM IST",
  mapEmbedUrl: "",
  mapDirectionsUrl: "https://maps.google.com",
  latitude: "",
  longitude: "",
  socialHandle: "@printkit.official",
  instagramUrl: "https://instagram.com",
  facebookUrl: "https://facebook.com",
  linkedinUrl: "https://linkedin.com",
  youtubeUrl: "https://youtube.com",
  twitterUrl: "https://x.com",
  googleRating: "4.8",
  googleReviewCount: 128,
  googleReviewUrl: "https://google.com",
};
