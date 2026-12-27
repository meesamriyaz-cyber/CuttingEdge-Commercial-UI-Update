import { motion } from "framer-motion";
import indianRailwayImage from "../assets/images/northern-railway.jpg";
import jkPoliceImage from "../assets/images/jkpolice.png";
import jkTourismImage from "../assets/images/jktourism.jpg";
import kvkImage from "../assets/images/kvk.webp";
import kvkBudgamImage from "../assets/images/kvk-budgam.png";
import universityOfKashmirImage from "../assets/images/uk.png";
import kvkSrinagarImage from "../assets/images/kvk-srinagar.jpg";
import rbSoporeImage from "../assets/images/R&B-sopore.jpg";
import skaustImage from "../assets/images/skaust.jpg";
import phq from "../assets/images/jk-phq.png";
export default function BrandMarquee() {
  const brands = [
    { src: indianRailwayImage, alt: "Indian Railway" },
    { src: jkPoliceImage, alt: "JK Police" },
    { src: jkTourismImage, alt: "JK Tourism" },
    { src: kvkImage, alt: "KVK" },
    { src: kvkBudgamImage, alt: "KVK Budgam" },
    { src: universityOfKashmirImage, alt: "University of Kashmir" },
    { src: kvkSrinagarImage, alt: "kvk srinagar" },
    { src: rbSoporeImage, alt: "R&B Sopore" },
    { src: skaustImage, alt: "SKUAST" },
    { src: phq, alt: "JK PHQ" },
  ];
  return (
    <div className="relative mt-6 overflow-hidden w-full max-w-md">
      <div className="text-xs uppercase tracking-wider text-center lg:text-left mb-3">
        <p className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-400">
          Our Clients
        </p>
      </div>

      <div className="relative overflow-hidden">
        <motion.div
          className="flex gap-8 items-center"
          animate={{ x: ["0%", "-50%"] }}
          transition={{
            repeat: Infinity,
            duration: 30,
            ease: "linear",
          }}
        >
          {/* duplicate list for seamless loop */}
          {[...brands, ...brands].map((b, idx) => (
            <div
              key={idx}
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 ring-1 ring-slate-900/10 dark:bg-white/95 dark:ring-white/10"
            >
              <img
                src={b.src}
                alt={b.alt}
                className="h-full w-full object-contain transition-opacity hover:opacity-100"
              />
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
