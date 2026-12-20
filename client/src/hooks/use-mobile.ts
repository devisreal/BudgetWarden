import { useEffect, useState } from "react";

const MOBILE_BREAKPOINT = 768;

// Returns true when the screen is phone sized. The sidebar uses this to decide
// whether to show itself as a slide-over panel.
export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      `(max-width: ${MOBILE_BREAKPOINT - 1}px)`,
    );

    function updateIsMobile() {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    }

    updateIsMobile(); // check once when the component first appears
    mediaQuery.addEventListener("change", updateIsMobile);

    // Clean up: stop listening when the component is removed
    return () => mediaQuery.removeEventListener("change", updateIsMobile);
  }, []);

  return isMobile;
}
