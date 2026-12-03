import { useEffect, useState } from "react";

export type Route = "projects" | "stats";

const read = (): Route => (window.location.hash.startsWith("#/stats") ? "stats" : "projects");

export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(read);
  useEffect(() => {
    const onChange = () => {
      setRoute(read());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}
