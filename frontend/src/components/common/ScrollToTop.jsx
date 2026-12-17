import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const homeSections = [
  "#our-story",
  "#customer-reviews",
  "#visit-us",
  "#reservation",
];

export default function ScrollToTop() {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (pathname === "/" && homeSections.includes(hash)) {
        const section = document.getElementById(hash.slice(1));

        if (section) {
          const reduceMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
          ).matches;

          const top =
            section.getBoundingClientRect().top +
            window.scrollY -
            90;

          window.scrollTo({
            top: Math.max(0, top),
            behavior: reduceMotion ? "instant" : "smooth",
          });

          return;
        }
      }

      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant",
      });
    });

    return () => cancelAnimationFrame(frame);
  }, [pathname, hash, key]);

  return null;
}