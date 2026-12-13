"use client";

import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import {
  type ReactNode,
  useEffect,
  useRef,
  useSyncExternalStore,
} from "react";

const FINE_POINTER_QUERY = "(pointer: fine)";
function subscribeFinePointer(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  const mql = window.matchMedia(FINE_POINTER_QUERY);
  mql.addEventListener("change", cb);
  return () => mql.removeEventListener("change", cb);
}
function getFinePointerSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia(FINE_POINTER_QUERY).matches;
}
function useIsFinePointer() {
  return useSyncExternalStore(
    subscribeFinePointer,
    getFinePointerSnapshot,
    () => false
  );
}

let gsapPluginsRegistered = false;
function ensureGsapPlugins() {
  if (!gsapPluginsRegistered && typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
    gsapPluginsRegistered = true;
  }
}

/**
 * 1. Smooth Scrolling (Lenis synced cleanly with GSAP ScrollTrigger)
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced || typeof window === "undefined") return;
    ensureGsapPlugins();

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [prefersReduced]);

  return <>{children}</>;
}

/**
 * 2. Smooth Page Transitions (App Router pathname-keyed entrance)
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <>{children}</>;
  }

  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/**
 * 3. Hero Image Reveal + Subtle Desktop Scroll Parallax
 */
export function HeroImageReveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const frameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReduced || typeof window === "undefined") return;
    if (window.innerWidth < 1024) return;
    ensureGsapPlugins();

    const el = frameRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      gsap.to(el, {
        y: -22,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top 20%",
          end: "bottom top",
          scrub: 0.8,
        },
      });
    }, frameRef);

    return () => ctx.revert();
  }, [prefersReduced]);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={frameRef} className={className}>
      <motion.div
        initial={{
          clipPath: "inset(6% 4% 6% 4% round 2rem)",
          scale: 1.05,
          opacity: 0.85,
        }}
        animate={{
          clipPath: "inset(0% 0% 0% 0% round 2rem)",
          scale: 1,
          opacity: 1,
        }}
        transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
        className="h-full w-full"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * 4. Kinetic Editorial Typography (masked line/phrase reveal)
 */
export function KineticWord({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <span className={className}>{children}</span>;
  }

  return (
    <span className="inline-block overflow-hidden align-bottom py-[0.04em]">
      <motion.span
        initial={{ y: "105%", opacity: 0 }}
        animate={{ y: "0%", opacity: 1 }}
        transition={{
          duration: 0.78,
          delay,
          ease: [0.16, 1, 0.3, 1],
        }}
        className={`inline-block ${className}`}
      >
        {children}
      </motion.span>
    </span>
  );
}

/**
 * Scroll-reactive Kinetic Philosophy Ribbon
 */
export function KineticPhilosophyTrack({ items }: { items: string[] }) {
  const prefersReduced = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReduced || typeof window === "undefined") return;
    ensureGsapPlugins();

    const el = trackRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { xPercent: 0 },
        {
          xPercent: -12,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.9,
          },
        }
      );
    }, trackRef);

    return () => ctx.revert();
  }, [prefersReduced]);

  const repeated = [...items, ...items];

  return (
    <div
      aria-hidden="true"
      className="w-full overflow-x-clip border-y border-[#82927A]/20 bg-[#EDE8DD]/70 py-3.5 select-none"
    >
      <div
        ref={trackRef}
        className="flex w-max items-center gap-8 px-4 will-change-transform"
      >
        {repeated.map((label, idx) => (
          <span
            key={`${label}-${idx}`}
            className="inline-flex items-center gap-6 whitespace-nowrap"
          >
            <span className="font-display text-xl italic tracking-wide text-[#263B32]/85 sm:text-2xl">
              {label}
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#B69B65]" />
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * 5. Subtle Parallax Container (desktop only, reduced-motion safe)
 */
export function ParallaxContainer({
  children,
  offset = 18,
  className = "",
}: {
  children: ReactNode;
  offset?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReduced || typeof window === "undefined") return;
    if (window.innerWidth < 1024) return;
    ensureGsapPlugins();

    const el = ref.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: offset },
        {
          y: -offset,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.75,
          },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, [prefersReduced, offset]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/**
 * 6. Staggered Scroll Reveal (GSAP ScrollTrigger)
 */
export function StaggerRevealGrid({
  children,
  className = "",
  stagger = 0.09,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
}) {
  const prefersReduced = useReducedMotion();
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReduced || typeof window === "undefined") return;
    ensureGsapPlugins();

    const el = gridRef.current;
    if (!el) return;

    const items = el.querySelectorAll<HTMLElement>("[data-stagger-item]");
    if (items.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.from(items, {
        y: 26,
        opacity: 0,
        duration: 0.72,
        stagger,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          once: true,
        },
      });
    }, gridRef);

    return () => ctx.revert();
  }, [prefersReduced, stagger]);

  return (
    <div ref={gridRef} className={className}>
      {children}
    </div>
  );
}

/**
 * 7. Animated Number Counter (GSAP ScrollTrigger)
 */
export function AnimatedCounter({
  target,
  prefix = "",
  suffix = "",
  className = "",
}: {
  target: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const numRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (prefersReduced || typeof window === "undefined") return;
    ensureGsapPlugins();

    const el = numRef.current;
    if (!el) return;

    const counter = { val: 0 };
    const ctx = gsap.context(() => {
      gsap.to(counter, {
        val: target,
        duration: 1.35,
        ease: "power2.out",
        scrollTrigger: {
          trigger: el,
          start: "top 90%",
          once: true,
        },
        onUpdate: () => {
          el.textContent = `${prefix}${Math.round(counter.val)}${suffix}`;
        },
      });
    }, numRef);

    return () => ctx.revert();
  }, [target, prefix, suffix, prefersReduced]);

  return (
    <span ref={numRef} className={className}>
      {prefix}
      {target}
      {suffix}
    </span>
  );
}

/**
 * 8. Subtle Interactive 3D Card Hover (pointer-fine only, hardware-accelerated)
 */
export function TiltCard3D({
  children,
  className = "",
  maxTilt = 4,
}: {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}) {
  const prefersReduced = useReducedMotion();
  const finePointer = useIsFinePointer();

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);

  const springX = useSpring(rotateX, { stiffness: 220, damping: 24 });
  const springY = useSpring(rotateY, { stiffness: 220, damping: 24 });
  const sheen = useMotionTemplate`radial-gradient(360px circle at ${glowX}% ${glowY}%, rgba(182, 155, 101, 0.14), transparent 72%)`;

  const enabled = finePointer && !prefersReduced;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rotateX.set((0.5 - py) * 2 * maxTilt);
    rotateY.set((px - 0.5) * 2 * maxTilt);
    glowX.set(px * 100);
    glowY.set(py * 100);
  };

  const handleMouseLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
    glowX.set(50);
    glowY.set(50);
  };

  if (!enabled) {
    return <div className={`relative ${className}`}>{children}</div>;
  }

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX: springX,
        rotateY: springY,
        transformPerspective: 950,
        transformStyle: "preserve-3d",
      }}
      className={`relative will-change-transform transition-shadow duration-300 ${className}`}
    >
      <motion.div
        aria-hidden="true"
        style={{ background: sheen }}
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
      />
      {children}
    </motion.div>
  );
}

/**
 * 9. Magnetic Button Hover Effect (pointer-fine only)
 */
export function MagneticButton({
  children,
  className = "",
  strength = 7,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const prefersReduced = useReducedMotion();
  const finePointer = useIsFinePointer();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 18 });
  const springY = useSpring(y, { stiffness: 260, damping: 18 });

  const enabled = finePointer && !prefersReduced;

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  if (!enabled) {
    return <div className={`inline-block ${className}`}>{children}</div>;
  }

  return (
    <motion.div
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ x: springX, y: springY }}
      className={`inline-block will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * 10. SVG Line Drawing Botanical Divider & Process Connector
 */
export function BotanicalLineSvg({
  variant = "lotus",
  className = "",
}: {
  variant?: "lotus" | "process";
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (prefersReduced || typeof window === "undefined") return;
    ensureGsapPlugins();

    const svg = svgRef.current;
    if (!svg) return;

    const paths = svg.querySelectorAll<SVGGeometryElement>("path");
    const ctx = gsap.context(() => {
      paths.forEach((p) => {
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
      });

      gsap.to(paths, {
        strokeDashoffset: 0,
        duration: 1.5,
        stagger: 0.14,
        ease: "power2.inOut",
        scrollTrigger: {
          trigger: svg,
          start: "top 88%",
          once: true,
        },
      });
    }, svgRef);

    return () => ctx.revert();
  }, [prefersReduced]);

  if (variant === "process") {
    return (
      <svg
        ref={svgRef}
        viewBox="0 0 1120 56"
        fill="none"
        aria-hidden="true"
        className={`w-full ${className}`}
      >
        <path
          d="M 40 28 C 210 6, 360 50, 560 28 C 760 6, 910 50, 1080 28"
          stroke="#B69B65"
          strokeOpacity="0.6"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <path
          d="M 40 28 C 210 46, 360 10, 560 28 C 760 46, 910 10, 1080 28"
          stroke="#82927A"
          strokeOpacity="0.45"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 240 48"
      fill="none"
      aria-hidden="true"
      className={`h-10 w-52 ${className}`}
    >
      <path
        d="M 10 24 H 90 C 102 24, 110 8, 120 6 C 130 8, 138 24, 150 24 H 230"
        stroke="#B69B65"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M 120 6 C 104 16, 102 34, 120 42 C 138 34, 136 16, 120 6 Z"
        stroke="#82927A"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M 96 28 C 98 16, 110 14, 120 26 C 130 14, 142 16, 144 28"
        stroke="#82927A"
        strokeOpacity="0.65"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
