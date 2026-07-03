import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
// @ts-ignore
import loveBg from '../assets/images/romantic_love_bg_1783036065384.jpg';

interface FloatingHeart {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
  duration: number;
  opacity: number;
}

export default function BackgroundHearts() {
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);

  // Spawn gentle background hearts
  useEffect(() => {
    const initialHearts = Array.from({ length: 18 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100, // percentage of width
      y: Math.random() * 100, // percentage of height
      size: Math.random() * 24 + 10,
      delay: Math.random() * 5,
      duration: Math.random() * 20 + 15,
      opacity: Math.random() * 0.4 + 0.1,
    }));
    setHearts(initialHearts);

    const interval = setInterval(() => {
      setHearts((prev) => {
        // Keep it capped at 25 items to prevent performance issues
        const kept = prev.filter((h) => Math.random() > 0.15);
        if (kept.length < 25) {
          return [
            ...kept,
            {
              id: Date.now() + Math.random(),
              x: Math.random() * 100,
              y: 110, // spawn off screen bottom
              size: Math.random() * 24 + 10,
              delay: 0,
              duration: Math.random() * 20 + 15,
              opacity: Math.random() * 0.4 + 0.1,
            },
          ];
        }
        return kept;
      });
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden select-none pointer-events-none z-0">
      {/* Background Image Layer with gorgeous CSS gradient fallback */}
      <div 
        className="absolute inset-0 w-full h-full bg-cover bg-center bg-no-repeat transition-all duration-700 brightness-95 scale-[1.01]"
        style={{
          backgroundImage: `url(${loveBg})`,
          backgroundColor: '#3b0d1e', // dark crimson base
        }}
      />

      {/* Decorative Golden Floral/Leaf Corner Elements mimicking the beautiful corners in the source design */}
      {/* Upper Right Corner Golden Vines */}
      <div className="absolute top-0 right-0 w-48 h-48 sm:w-64 sm:h-64 opacity-60">
        <svg viewBox="0 0 100 100" fill="currentColor" className="text-amber-200/40 w-full h-full">
          <path d="M100,0 C80,10 65,30 60,50 C58,58 64,68 70,60 C75,53 72,40 85,30 C90,26 95,20 100,0 Z" />
          <circle cx="75" cy="40" r="3" className="fill-amber-300/30" />
          <circle cx="62" cy="55" r="2" className="fill-amber-300/30" />
          <path d="M100,15 C90,25 80,45 82,55 C84,65 92,70 95,60 C97,50 90,40 100,15 Z" />
        </svg>
      </div>

      {/* Bottom Left Corner Golden Vines */}
      <div className="absolute bottom-0 left-0 w-48 h-48 sm:w-64 sm:h-64 opacity-50 rotate-180">
        <svg viewBox="0 0 100 100" fill="currentColor" className="text-amber-200/40 w-full h-full">
          <path d="M100,0 C80,10 65,30 60,50 C58,58 64,68 70,60 C75,53 72,40 85,30 C90,26 95,20 100,0 Z" />
          <circle cx="75" cy="40" r="3" className="fill-amber-300/30" />
          <path d="M100,15 C90,25 80,45 82,55 C84,65 92,70 95,60 C97,50 90,40 100,15 Z" />
        </svg>
      </div>

      {/* Floating Bokeh Hearts Overlay */}
      <AnimatePresence>
        {hearts.map((h) => (
          <motion.div
            key={h.id}
            initial={{ y: `${h.y}vh`, x: `${h.x}vw`, opacity: 0, scale: 0.6 }}
            animate={{
              y: '-20vh',
              x: [
                `${h.x}vw`,
                `${h.x + (Math.random() > 0.5 ? 8 : -8)}vw`,
                `${h.x}vw`,
              ],
              opacity: [0, h.opacity, h.opacity, 0],
              scale: [0.6, 1, 1, 0.5],
            }}
            exit={{ opacity: 0 }}
            transition={{
              duration: h.duration,
              delay: h.delay,
              ease: 'easeInOut',
              repeat: Infinity,
            }}
            className="absolute text-pink-300/20 select-none pointer-events-none filter drop-shadow-[0_0_8px_rgba(255,100,150,0.4)]"
            style={{
              width: h.size,
              height: h.size,
            }}
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Subtle glowing center highlight to enhance content readability */}
      <div className="absolute inset-0 bg-radial-to-c from-pink-500/10 via-transparent to-[#10030a]/40 mix-blend-color-dodge pointer-events-none" />
    </div>
  );
}
