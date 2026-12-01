export type ProductAttributeType = "select" | "text" | "number";

export interface ProductAttribute {
  name: string;
  key: string;
  type: ProductAttributeType;
  options?: string[];
  required?: boolean;
  placeholder?: string;
}

export interface ProductPrice {
  selections: Record<string, string>;
  price?: number;
  priceType?: "fixed" | "starting" | "per-unit";
}

export interface ProductItem {
  id: string;
  name: string;
  category: string;
  type: "configurable" | "contact";
  cardType?: 1 | 2 | 3 | 4 | 5 | 6;
  description?: string;
  imageUrl?: string;
  imagePublicId?: string;
  attributes: ProductAttribute[];
  pricing?: ProductPrice[];
  contactMessage?: string;
  pricingNote?: string;
  sortOrder?: number;
  isActive?: boolean;
}

export interface CategoryItem {
  id: string;
  name: string;
  sortOrder?: number;
  isActive?: boolean;
}

export type CarouselBadgeIconName =
  | "FileText"
  | "Layers"
  | "Award"
  | "Zap"
  | "Sparkles"
  | "ShieldCheck"
  | "Truck"
  | "Tag"
  | "Frame"
  | "CheckCircle2"
  | "Palette"
  | "Printer"
  | "Package";

export interface CarouselBadge {
  icon: CarouselBadgeIconName;
  title: string;
  sub: string;
}

export interface CarouselSlide {
  id: string;
  categoryTag: string;
  titleWhite: string;
  titleRed: string;
  description: string;
  primaryCta: string;
  secondaryCta: string;
  primaryCtaLink?: string;
  secondaryCtaLink?: string;
  startingPrice?: string;
  turnaround?: string;
  specCode?: string;
  imageDesktopUrl: string;
  imageDesktopPublicId?: string;
  imageTabletUrl?: string;
  imageTabletPublicId?: string;
  imageMobileUrl?: string;
  imageMobilePublicId?: string;
  badges: CarouselBadge[];
  features: string[];
  sortOrder: number;
  isActive: boolean;
}

export interface GoogleReviewItem {
  id: string;
  name: string;
  initials: string;
  avatarUrl?: string;
  avatarPublicId?: string;
  bgColor: string;
  rating: number;
  comment: string;
  reviewDate?: string;
  sortOrder: number;
  isActive: boolean;
}

export interface SiteSettings {
  businessName: string;
  tagline: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  address: string;
  workingHours: string;
  mapEmbedUrl: string;
  mapDirectionsUrl: string;
  latitude: string;
  longitude: string;
  socialHandle: string;
  instagramUrl: string;
  facebookUrl: string;
  linkedinUrl: string;
  youtubeUrl: string;
  twitterUrl: string;
  googleRating: string;
  googleReviewCount: number;
  googleReviewUrl: string;
}

export interface InquiryItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  product: string;
  quantity: string;
  message: string;
  status: "new" | "in_progress" | "resolved";
  createdAt: string;
}

export interface MediaAsset {
  id: string;
  publicId: string;
  url: string;
  folder: string;
  format?: string;
  width?: number;
  height?: number;
  bytes?: number;
  altText?: string;
  createdAt: string;
}

export interface StorefrontData {
  products: ProductItem[];
  categories: CategoryItem[];
  carouselSlides: CarouselSlide[];
  reviews: GoogleReviewItem[];
  settings: SiteSettings;
  source: "database" | "defaults";
}
