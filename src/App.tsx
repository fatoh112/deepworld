import { Navigate, Route, Routes, useParams } from "react-router";
import { LangProvider, useLang } from "./i18n/LangProvider";
import { Layout } from "./components/site/Layout";
import { container } from "./components/site/blocks";
import { useProjects } from "./hooks/useProjects";
import { AboutPage } from "./pages/AboutPage";
import { ContactPage } from "./pages/ContactPage";
import { EventsPage } from "./pages/EventsPage";
import { ImpactPage } from "./pages/ImpactPage";
import { ProjectsPage } from "./pages/ProjectsPage";
import { StatsPage } from "./pages/StatsPage";

function Shell() {
  const { lang = "ar" } = useParams();
  return (
    <LangProvider lang={lang}>
      <Layout />
    </LangProvider>
  );
}

/** Earlier stats prototype, kept reachable at /:lang/stats but not linked from the menu. */
function StatsRoute() {
  const { projects, loading, error } = useProjects();
  return <StatsPage projects={projects} loading={loading} error={error} />;
}

function ComingSoon() {
  const { t } = useLang();
  return (
    <section className={`${container} py-28 text-center`}>
      <h1 className="text-3xl font-bold text-heading">{t("pages.coming_soon.title")}</h1>
      <p className="mt-3 text-ink">{t("pages.coming_soon.message")}</p>
    </section>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/ar/projects" replace />} />
      <Route path="/:lang" element={<Shell />}>
        <Route index element={<Navigate to="projects" replace />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="impact" element={<ImpactPage />} />
        <Route path="events" element={<EventsPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="stats" element={<StatsRoute />} />
        <Route path="*" element={<ComingSoon />} />
      </Route>
    </Routes>
  );
}
