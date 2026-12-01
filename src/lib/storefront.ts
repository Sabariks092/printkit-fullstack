import {
  DEFAULT_CAROUSEL_SLIDES,
  DEFAULT_CATEGORIES,
  DEFAULT_PRODUCTS,
  DEFAULT_REVIEWS,
  DEFAULT_SITE_SETTINGS,
} from "@/data/defaults";
import { getSql, isDatabaseConfigured } from "@/lib/db";
import type {
  CarouselBadge,
  CarouselSlide,
  CategoryItem,
  GoogleReviewItem,
  ProductAttribute,
  ProductItem,
  ProductPrice,
  SiteSettings,
  StorefrontData,
} from "@/types/cms";

export function mapProductRow(row: Record<string, unknown>): ProductItem {
  return {
    id: String(row.id),
    name: String(row.name),
    category: String(row.category),
    type: row.type === "contact" ? "contact" : "configurable",
    cardType: (Number(row.card_type) || 2) as 1 | 2 | 3 | 4 | 5 | 6,
    description: String(row.description ?? ""),
    imageUrl: String(row.image_url ?? ""),
    imagePublicId: String(row.image_public_id ?? ""),
    attributes: Array.isArray(row.attributes)
      ? (row.attributes as ProductAttribute[])
      : [],
    pricing: Array.isArray(row.pricing) ? (row.pricing as ProductPrice[]) : [],
    contactMessage: String(row.contact_message ?? ""),
    pricingNote: String(row.pricing_note ?? ""),
    sortOrder: Number(row.sort_order ?? 0),
    isActive: row.is_active !== false,
  };
}

export function mapSlideRow(row: Record<string, unknown>): CarouselSlide {
  return {
    id: String(row.id),
    categoryTag: String(row.category_tag ?? ""),
    titleWhite: String(row.title_white ?? ""),
    titleRed: String(row.title_red ?? ""),
    description: String(row.description ?? ""),
    primaryCta: String(row.primary_cta ?? "Explore Products"),
    secondaryCta: String(row.secondary_cta ?? "Contact Us"),
    primaryCtaLink: String(row.primary_cta_link ?? "#products"),
    secondaryCtaLink: String(row.secondary_cta_link ?? "#contact"),
    startingPrice: String(row.starting_price ?? ""),
    turnaround: String(row.turnaround ?? ""),
    specCode: String(row.spec_code ?? ""),
    imageDesktopUrl: String(row.image_desktop_url ?? ""),
    imageDesktopPublicId: String(row.image_desktop_public_id ?? ""),
    imageTabletUrl: String(row.image_tablet_url ?? ""),
    imageTabletPublicId: String(row.image_tablet_public_id ?? ""),
    imageMobileUrl: String(row.image_mobile_url ?? ""),
    imageMobilePublicId: String(row.image_mobile_public_id ?? ""),
    badges: Array.isArray(row.badges) ? (row.badges as CarouselBadge[]) : [],
    features: Array.isArray(row.features) ? (row.features as string[]) : [],
    sortOrder: Number(row.sort_order ?? 0),
    isActive: row.is_active !== false,
  };
}

export function mapReviewRow(row: Record<string, unknown>): GoogleReviewItem {
  return {
    id: String(row.id),
    name: String(row.name ?? ""),
    initials: String(row.initials ?? "PK"),
    avatarUrl: String(row.avatar_url ?? ""),
    avatarPublicId: String(row.avatar_public_id ?? ""),
    bgColor: String(row.bg_color ?? "#4285F4"),
    rating: Number(row.rating ?? 5),
    comment: String(row.comment ?? ""),
    reviewDate: String(row.review_date ?? ""),
    sortOrder: Number(row.sort_order ?? 0),
    isActive: row.is_active !== false,
  };
}

export function mapSettingsRow(row: Record<string, unknown>): SiteSettings {
  return {
    businessName: String(row.business_name ?? DEFAULT_SITE_SETTINGS.businessName),
    tagline: String(row.tagline ?? DEFAULT_SITE_SETTINGS.tagline),
    phone: String(row.phone ?? DEFAULT_SITE_SETTINGS.phone),
    whatsappNumber: String(row.whatsapp_number ?? DEFAULT_SITE_SETTINGS.whatsappNumber),
    email: String(row.email ?? DEFAULT_SITE_SETTINGS.email),
    address: String(row.address ?? DEFAULT_SITE_SETTINGS.address),
    workingHours: String(row.working_hours ?? DEFAULT_SITE_SETTINGS.workingHours),
    mapEmbedUrl: String(row.map_embed_url ?? ""),
    mapDirectionsUrl: String(row.map_directions_url ?? DEFAULT_SITE_SETTINGS.mapDirectionsUrl),
    latitude: String(row.latitude ?? ""),
    longitude: String(row.longitude ?? ""),
    socialHandle: String(row.social_handle ?? DEFAULT_SITE_SETTINGS.socialHandle),
    instagramUrl: String(row.instagram_url ?? DEFAULT_SITE_SETTINGS.instagramUrl),
    facebookUrl: String(row.facebook_url ?? DEFAULT_SITE_SETTINGS.facebookUrl),
    linkedinUrl: String(row.linkedin_url ?? DEFAULT_SITE_SETTINGS.linkedinUrl),
    youtubeUrl: String(row.youtube_url ?? DEFAULT_SITE_SETTINGS.youtubeUrl),
    twitterUrl: String(row.twitter_url ?? DEFAULT_SITE_SETTINGS.twitterUrl),
    googleRating: String(row.google_rating ?? DEFAULT_SITE_SETTINGS.googleRating),
    googleReviewCount: Number(row.google_review_count ?? DEFAULT_SITE_SETTINGS.googleReviewCount),
    googleReviewUrl: String(row.google_review_url ?? DEFAULT_SITE_SETTINGS.googleReviewUrl),
  };
}

export async function getStorefrontData(): Promise<StorefrontData> {
  if (!isDatabaseConfigured()) {
    return {
      products: DEFAULT_PRODUCTS,
      categories: DEFAULT_CATEGORIES,
      carouselSlides: DEFAULT_CAROUSEL_SLIDES,
      reviews: DEFAULT_REVIEWS,
      settings: DEFAULT_SITE_SETTINGS,
      source: "defaults",
    };
  }

  try {
    const sql = getSql();
    const [prodRows, catRows, slideRows, reviewRows, settingsRows] =
      await Promise.all([
        sql`SELECT * FROM products WHERE is_active = TRUE ORDER BY sort_order ASC, created_at ASC`,
        sql`SELECT * FROM categories WHERE is_active = TRUE ORDER BY sort_order ASC, name ASC`,
        sql`SELECT * FROM carousel_slides WHERE is_active = TRUE ORDER BY sort_order ASC, created_at ASC`,
        sql`SELECT * FROM google_reviews WHERE is_active = TRUE ORDER BY sort_order ASC, created_at DESC`,
        sql`SELECT * FROM site_settings WHERE id = 'default' LIMIT 1`,
      ]);

    const products: ProductItem[] =
      prodRows.length > 0 ? prodRows.map(mapProductRow) : DEFAULT_PRODUCTS;
    const categories: CategoryItem[] =
      catRows.length > 0
        ? catRows.map((r) => ({
            id: String(r.id),
            name: String(r.name),
            sortOrder: Number(r.sort_order ?? 0),
            isActive: r.is_active !== false,
          }))
        : DEFAULT_CATEGORIES;
    const carouselSlides: CarouselSlide[] =
      slideRows.length > 0
        ? slideRows.map(mapSlideRow)
        : DEFAULT_CAROUSEL_SLIDES;
    const reviews: GoogleReviewItem[] =
      reviewRows.length > 0 ? reviewRows.map(mapReviewRow) : DEFAULT_REVIEWS;
    const settings: SiteSettings =
      settingsRows.length > 0
        ? mapSettingsRow(settingsRows[0])
        : DEFAULT_SITE_SETTINGS;

    return {
      products,
      categories,
      carouselSlides,
      reviews,
      settings,
      source: "database",
    };
  } catch {
    return {
      products: DEFAULT_PRODUCTS,
      categories: DEFAULT_CATEGORIES,
      carouselSlides: DEFAULT_CAROUSEL_SLIDES,
      reviews: DEFAULT_REVIEWS,
      settings: DEFAULT_SITE_SETTINGS,
      source: "defaults",
    };
  }
}
