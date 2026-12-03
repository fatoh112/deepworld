import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import { FaFacebookF, FaInstagram, FaTiktok, FaWhatsapp, FaXTwitter, FaYoutube } from "react-icons/fa6";
import { Toaster } from "sonner";
import { BRAND } from "../../brand";
import { useLang } from "../../i18n/LangProvider";
import { useSmoothScroll } from "../../lib/useSmoothScroll";
import { DonateDrawer } from "../DonateDrawer";
import { ScrollProgress } from "../motion/ScrollProgress";
import { Cursor, Intro, Magnetic, RouteWipe } from "../fx/Effects";
import { Wordmark } from "../motion/Wordmark";
import { btnPrimary, container } from "./blocks";

interface DonateCtx {
  open: (projectTitle?: string) => void;
}
const DonateContext = createContext<DonateCtx>({ open: () => undefined });
export const useDonate = () => useContext(DonateContext);

function LanguageMenu() {
  const { lang, languages, t } = useLang();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = languages.find((l) => l.code === lang);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const switchTo = (code: string) => {
    setOpen(false);
    navigate(location.pathname.replace(/^\/[^/]+/, `/${code}`) + location.search);
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t("common.change_language")}: ${current?.native_name ?? lang}`}
        onClick={() => setOpen((o) => !o)}
        className="flex h-10 items-center gap-1 px-2 text-sm font-semibold uppercase text-heading hover:text-brand focus-visible:outline-2 focus-visible:outline-brand"
      >
        {lang}
        <ChevronDown className="h-4 w-4" aria-hidden />
      </button>
      {open && (
        <ul role="listbox" className="absolute end-0 top-12 z-50 w-44 border border-line bg-white py-1 shadow-card">
          {languages.map((l) => (
            <li key={l.code} role="option" aria-selected={l.code === lang}>
              <button
                type="button"
                onClick={() => switchTo(l.code)}
                className={`w-full px-4 py-2 text-start text-sm hover:bg-paper ${l.code === lang ? "font-bold text-brand" : "text-heading"}`}
              >
                {l.native_name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Header({ onDonate }: { onDonate: () => void }) {
  const { t, href, menus, lang } = useLang();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState("");

  useEffect(() => setMenuOpen(false), [location.pathname]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (q.trim().length < 2) return;
    setSearchOpen(false);
    navigate(`/${lang}/projects?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-2 focus:top-2 focus:bg-white focus:px-3 focus:py-2">
        {t("common.skip_to_content")}
      </a>
      <nav aria-label={t("common.main_navigation")} className={`${container} flex h-20 items-center justify-between gap-4`}>
        <Link to={href("/projects")} className="shrink-0">
          <img src={BRAND.logo} alt={BRAND.name} className="h-16 w-auto" />
        </Link>

        <ul className="hidden items-center gap-5 lg:flex xl:gap-9">
          {menus.header.map((item) => (
            <li key={item.url}>
              <NavLink
                to={href(item.url)}
                end={item.url === "/"}
                className={({ isActive }) =>
                  `whitespace-nowrap border-b-2 py-2 text-[15px] font-medium transition ${
                    isActive ? "border-brand text-heading" : "border-transparent text-ink hover:text-heading"
                  }`
                }
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1 sm:gap-2">
          <LanguageMenu />
          <button
            type="button"
            aria-label={t("common.search")}
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((o) => !o)}
            className="flex h-10 w-10 items-center justify-center text-heading hover:text-brand focus-visible:outline-2 focus-visible:outline-brand"
          >
            <Search className="h-5 w-5" />
          </button>
          <div className="hidden sm:block">
            <Magnetic>
              <button type="button" onClick={onDonate} className={`${btnPrimary} relative overflow-hidden`}>
                <span className="shine" aria-hidden />
                {t("common.donate_now")}
              </button>
            </Magnetic>
          </div>
          <button
            type="button"
            aria-label={t("common.toggle_navigation")}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((o) => !o)}
            className="flex h-10 w-10 items-center justify-center text-heading lg:hidden"
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </nav>

      {searchOpen && (
        <form onSubmit={submit} role="search" className="border-t border-line">
          <div className={`${container} py-4`}>
            <input
              autoFocus
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("search.placeholder")}
              aria-label={t("common.search")}
              className="w-full border-b-2 border-heading bg-transparent py-3 font-display text-2xl text-heading outline-none focus:border-brand"
            />
          </div>
        </form>
      )}

      {menuOpen && (
        <ul id="mobile-menu" className={`${container} border-t border-line py-3 lg:hidden`}>
          {menus.header.map((item) => (
            <li key={item.url} className="border-b border-line">
              <NavLink
                to={href(item.url)}
                end={item.url === "/"}
                className={({ isActive }) => `block py-3 font-display text-2xl ${isActive ? "text-brand" : "text-heading"}`}
              >
                {item.label}
              </NavLink>
            </li>
          ))}
          <li className="py-3 sm:hidden">
            <button type="button" onClick={onDonate} className={`${btnPrimary} w-full`}>
              {t("common.donate_now")}
            </button>
          </li>
        </ul>
      )}
      <ScrollProgress />
    </header>
  );
}

function Footer() {
  const { t, href, settings, menus } = useLang();
  const socials = [
    { url: settings.social_facebook, Icon: FaFacebookF, label: "Facebook" },
    { url: settings.social_instagram, Icon: FaInstagram, label: "Instagram" },
    { url: settings.social_youtube, Icon: FaYoutube, label: "YouTube" },
    { url: settings.contact_whatsapp ? `https://wa.me/${settings.contact_whatsapp.replace(/\D/g, "")}` : null, Icon: FaWhatsapp, label: "WhatsApp" },
    { url: settings.social_x, Icon: FaXTwitter, label: "X" },
    { url: settings.social_tiktok, Icon: FaTiktok, label: "TikTok" },
  ].filter((s) => s.url);
  const colTitle = "mb-5 text-sm font-semibold text-white/55";
  const link = "text-base text-white/85 transition hover:text-white";

  return (
    <footer className="bg-footer text-white">
      <div className={`${container} pt-20`}>
        <Wordmark text={BRAND.name} className="border-b border-white/15 pb-8 font-display text-6xl font-bold leading-none sm:text-8xl lg:text-[150px]" />
        <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            {settings.footer_about && <p className="max-w-sm text-lg leading-8 text-white/80">{settings.footer_about}</p>}
            <ul aria-label={t("common.follow_us")} className="mt-6 flex flex-wrap gap-2">
              {socials.map(({ url, Icon, label }) => (
                <li key={label}>
                  <a href={url ?? "#"} target="_blank" rel="noreferrer" aria-label={label} className="flex h-10 w-10 items-center justify-center border border-white/25 transition hover:bg-white hover:text-footer">
                    <Icon className="h-4 w-4" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-2 lg:col-start-6">
            <h2 className={colTitle}>{t("footer.site_links")}</h2>
            <ul className="space-y-3">
              {menus.footer_links.map((m) => (
                <li key={m.url}>
                  <Link to={href(m.url)} className={link}>{m.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-2">
            <h2 className={colTitle}>{t("footer.important_info")}</h2>
            <ul className="space-y-3">
              {menus.footer_info.map((m) => (
                <li key={m.url}>
                  <Link to={href(m.url)} className={link}>{m.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-3">
            <h2 className={colTitle}>{t("footer.contact_us")}</h2>
            <ul className="space-y-3 text-base text-white/85">
              <li>{settings.contact_address}</li>
              {settings.contact_phone && (
                <li>
                  <a href={`tel:${settings.contact_phone.replace(/\s/g, "")}`} dir="ltr" className="hover:text-white">{settings.contact_phone}</a>
                </li>
              )}
              {settings.contact_email && (
                <li>
                  <a href={`mailto:${settings.contact_email}`} className="hover:text-white">{settings.contact_email}</a>
                </li>
              )}
            </ul>
          </div>
        </div>
        <p className="border-t border-white/15 py-6 text-sm text-white/60">
          © {new Date().getFullYear()} {BRAND.name}. {t("common.all_rights_reserved")}
        </p>
      </div>
    </footer>
  );
}

export function Layout() {
  const [donate, setDonate] = useState<{ open: boolean; title?: string }>({ open: false });
  const ctx = useMemo<DonateCtx>(() => ({ open: (title) => setDonate({ open: true, title }) }), []);
  const { pathname } = useLocation();
  useSmoothScroll(typeof window !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <DonateContext.Provider value={ctx}>
      <div className="flex min-h-screen flex-col bg-paper text-ink antialiased">
        <Intro />
        <RouteWipe />
        <Cursor />
        <Toaster richColors position="top-center" />
        <DonateDrawer open={donate.open} onOpenChange={(open) => setDonate((d) => ({ ...d, open }))} projectTitle={donate.title} />
        <Header onDonate={() => ctx.open()} />
        <main id="main" className="flex-1">
          <Outlet />
        </main>
        <Footer />
      </div>
    </DonateContext.Provider>
  );
}
