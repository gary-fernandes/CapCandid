import {useEffect, useRef} from "react";

// Replay on navigation while respecting the operating system's motion preference.
export default function useEntrance(key, distance = 10) {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!node?.animate || preference.matches) return;
    const animation = node.animate([
      {opacity: 0.4, transform: "translateY(" + distance + "px)"},
      {opacity: 1, transform: "translateY(0)"}
    ], {duration: 260, easing: "cubic-bezier(.2,.8,.2,1)"});
    const stop = () => { if (preference.matches) animation.cancel(); };
    preference.addEventListener("change", stop);
    return () => {
      animation.cancel();
      preference.removeEventListener("change", stop);
    };
  }, [key, distance]);
  return ref;
}
