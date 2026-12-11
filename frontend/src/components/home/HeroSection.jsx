
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Coffee,
  Pause,
  Play,
} from "lucide-react";

import { motion, useReducedMotion } from "framer-motion";

const VIDEO_URL =
  `${import.meta.env.BASE_URL}videos/coffee-preparation.mp4`;

const POSTER_URL =
  `${import.meta.env.BASE_URL}images/coffee-hero.jpg`;

export default function HeroSection() {
  const videoRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const [isPlaying, setIsPlaying] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoError, setVideoError] = useState(false);

  useEffect(() => {
    const video = videoRef.current;

    if (!video || reduceMotion || videoError) {
      return;
    }

    video.play().catch(() => {
      setIsPlaying(false);
    });

    return () => video.pause();
  }, [reduceMotion, videoError]);

  const toggleVideo = async () => {
    const video = videoRef.current;

    if (!video) return;

    if (video.paused) {
      try {
        await video.play();
      } catch {
        setIsPlaying(false);
      }
    } else {
      video.pause();
    }
  };

  const scrollToNextSection = () => {
    document.getElementById("highlights")?.scrollIntoView({
      behavior: reduceMotion ? "instant" : "smooth",
    });
  };

  const reveal = (delay = 0) => ({
    initial: reduceMotion
      ? false
      : { opacity: 0, y: 28 },

    animate: {
      opacity: 1,
      y: 0,
    },

    transition: {
      duration: reduceMotion ? 0 : 0.9,
      delay: reduceMotion ? 0 : delay,
      ease: "easeOut",
    },
  });

  return (
    <section
      className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-espresso text-soft-white"
      aria-label="Welcome to Brew and Bloom"
    >
      {/* Background image and fallback */}

      <div
        aria-hidden="true"
        className="absolute inset-0 -z-30 bg-cover bg-center"
        style={{
          backgroundImage: `
            url("${POSTER_URL}"),
            radial-gradient(
              ellipse at 75% 40%,
              #6f4e37 0%,
              #2d1b14 65%
            )
          `,
        }}
      />

      {/* Cinematic coffee preparation video */}

      {!reduceMotion && !videoError && (
        <video
          ref={videoRef}
          className={`hero-video -z-20 transition-opacity duration-1000 ${
            videoReady ? "opacity-100" : "opacity-0"
          }`}
          src={VIDEO_URL}
          poster={POSTER_URL}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          onLoadedData={() => setVideoReady(true)}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onError={() => {
            setVideoError(true);
            setIsPlaying(false);
          }}
        />
      )}

      {/* Cinematic overlays */}

      <div
        aria-hidden="true"
        className="hero-overlay -z-10"
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-t from-espresso/80 via-transparent to-espresso/20"
      />

      {/* Hero content */}

      <div className="section-container relative pb-32 pt-32 md:pb-40 md:pt-40">

        <div className="max-w-3xl">

          {/* Eyebrow */}

          <motion.div
            {...reveal(0.1)}
            className="mb-6 flex items-center gap-3"
          >
            <span className="h-px w-7 shrink-0 bg-caramel sm:w-10" />

            <Coffee
              size={18}
              className="shrink-0 text-caramel"
            />

            <span className="text-[9px] font-medium uppercase tracking-[0.15em] text-caramel sm:text-xs sm:tracking-[0.25em]">
              Freshly brewed. Beautifully crafted.
            </span>
          </motion.div>

          {/* Main heading */}

          <motion.h1
            {...reveal(0.25)}
            className="font-heading text-[clamp(2.5rem,7vw,6rem)] font-bold leading-[1.12] tracking-[-0.045em]"
          >
            <span className="block">
              Every sip,
            </span>

            <span className="block">
              a little
            </span>

            <span className="block text-caramel">
              happiness.
            </span>
          </motion.h1>

          {/* Description */}

          <motion.p
            {...reveal(0.45)}
            className="mt-7 max-w-lg text-sm font-normal leading-[1.9] text-soft-white/80 md:text-base"
          >
            From the first aroma to the final sip,
            discover handcrafted coffee, delightful
            flavours and moments worth savouring.
          </motion.p>

          {/* Action buttons */}

          <motion.div
            {...reveal(0.65)}
            className="mt-9 flex flex-wrap gap-4"
          >
            <Link
              to="/menu"
              className="btn-caramel px-7 py-4"
            >
              Explore Menu
              <ArrowRight size={18} />
            </Link>

            <Link
              to="/reservations"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/50 px-7 py-4 text-sm font-medium text-soft-white transition-all duration-300 hover:border-caramel hover:bg-white/10"
            >
              Reserve a Table
              <ArrowUpRight size={17} />
            </Link>
          </motion.div>

          {/* Café information */}

          <motion.div
            {...reveal(0.85)}
            className="mt-9 flex flex-wrap items-center gap-3 text-[11px] font-normal text-soft-white/65 sm:text-xs"
          >
            <span className="h-2 w-2 rounded-full bg-sage" />

            Open daily

            <span className="text-caramel">·</span>

            8 AM – 10 PM

            <span className="text-caramel">·</span>

            Ratnapura, Sri Lanka
          </motion.div>

        </div>
      </div>

      {/* Bottom controls */}

      <div className="absolute inset-x-0 bottom-8">

        <div className="section-container flex items-center justify-between gap-4">

          <div className="hidden items-center gap-3 sm:flex">

            <span className="h-px w-10 bg-caramel/60" />

            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-soft-white/60">
              The art of coffee
            </span>

          </div>

          <button
            type="button"
            onClick={scrollToNextSection}
            className="group flex flex-col items-center gap-2 text-soft-white/70 transition-colors hover:text-caramel"
          >
            <span className="text-[10px] font-medium uppercase tracking-[0.15em]">
              Discover more
            </span>

            <ChevronDown
              size={23}
              className="animate-scroll-indicator"
            />
          </button>

          {!reduceMotion && !videoError && videoReady ? (
            <button
              type="button"
              onClick={toggleVideo}
              aria-label={
                isPlaying
                  ? "Pause background video"
                  : "Play background video"
              }
              className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-white/10 text-soft-white backdrop-blur-md transition-colors hover:bg-white/20"
            >
              {isPlaying ? (
                <Pause size={18} />
              ) : (
                <Play size={18} />
              )}
            </button>
          ) : (
            <div className="h-12 w-12" />
          )}

        </div>
      </div>

    </section>
  );
}
