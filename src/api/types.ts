export interface Language {
  code: string;
  direction: "rtl" | "ltr";
  flag: string;
  is_default: boolean;
  name: string;
  native_name: string;
}

export interface Settings {
  site_name: string;
  site_tagline: string | null;
  footer_about: string | null;
  logo: string | null;
  logo_light: string | null;
  favicon: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  contact_whatsapp: string | null;
  contact_address: string | null;
  working_hours: string | null;
  currency_symbol?: string | null;
  map_latitude: number | null;
  map_longitude: number | null;
  social_facebook: string | null;
  social_instagram: string | null;
  social_youtube: string | null;
  social_x: string | null;
  social_tiktok: string | null;
}

export interface MenuItem {
  label: string;
  url: string;
  new_tab: boolean;
}

export interface Menus {
  header: MenuItem[];
  footer_links: MenuItem[];
  footer_info: MenuItem[];
}

export interface PageSection {
  key: string;
  content: Record<string, unknown>;
}

/* ---- Page section shapes (all fields optional: the CMS may omit any of them) ---- */

export interface HeroContent {
  title?: string;
  subtitle?: string;
  text?: string;
  image?: string | null;
  image_srcset?: string | null;
  image_focus?: "left" | "right" | "center" | null;
  quote_title?: string;
  quote_text?: string;
}

export interface CtaContent {
  title?: string;
  subtitle?: string;
  button_label?: string;
  button_url?: string;
  image?: string | null;
  image_srcset?: string | null;
}

export interface AreaItem {
  slug: string;
  name: string;
  description?: string;
  tagline?: string;
  image?: string | null;
  icon?: string;
}

export interface AreasContent {
  badge?: string;
  title?: string;
  subtitle?: string;
  items?: AreaItem[];
  limit?: number;
}

export interface StatItem {
  icon?: string;
  value: string;
  label: string;
  detail?: string;
  note?: string;
}

export interface StatsContent {
  items?: StatItem[];
}

export interface PillarItem {
  icon?: string;
  title: string;
  text?: string;
}

export interface IntroContent {
  badge?: string;
  title?: string;
  subtitle?: string;
  text?: string;
  image?: string | null;
  image_srcset?: string | null;
  quote_title?: string;
  quote_text?: string;
  button_label?: string;
  button_url?: string;
}

export interface ResultItem {
  icon?: string;
  value: string;
  label: string;
  text?: string;
}

export interface Region {
  name: string;
  projects: number;
}

export interface ResultsContent {
  title?: string;
  subtitle?: string;
  items?: ResultItem[];
  map_title?: string;
  map_subtitle?: string;
  regions?: Region[];
}

export interface ChannelItem {
  type: "address" | "phone" | "whatsapp" | "email" | string;
  title: string;
  note?: string | null;
}

export interface InfoItem {
  icon?: string;
  title: string;
  value?: string;
  note?: string;
  link?: string;
}

export interface NewsletterContent {
  title?: string;
  subtitle?: string;
  button_label?: string;
  image?: string | null;
  image_srcset?: string | null;
}

export interface EventItem {
  slug: string;
  kind: string;
  title: string;
  summary: string | null;
  location: string | null;
  image: string | null;
  starts_at: string | null;
  ends_at: string | null;
  status: "past" | "ongoing" | "upcoming" | string;
}

export interface Paginated<T> {
  data: T[];
  meta: { current_page: number; last_page: number; per_page: number; total: number };
}
