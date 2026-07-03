import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  playPop, 
  playDodgingSound, 
  playYesCelebration, 
  startAmbientMusic, 
  stopAmbientMusic 
} from './utils/audio';
import BackgroundHearts from './components/BackgroundHearts';
import ConfessionVideoPlayer from './components/ConfessionVideoPlayer';
import { Volume2, VolumeX } from 'lucide-react';

interface BurstParticle {
  id: number;
  x: number;
  y: number;
  scale: number;
  color: string;
  angle: number;
  speed: number;
}

export default function App() {
  const [isAccepted, setIsAccepted] = useState(false);
  const [noBtnPos, setNoBtnPos] = useState({ x: 0, y: 0, count: 0 });
  const [particles, setParticles] = useState<BurstParticle[]>([]);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);

  // Dodging "No" button logic
  const handleNoBtnHover = (e?: any) => {
    if (e) {
      e.preventDefault();
    }
    playDodgingSound();
    
    // Compute a random position inside safe bounds.
    // Generates coordinates inside the container so it doesn't escape the browser view entirely.
    const maxOffset = 180;
    const randomX = (Math.random() - 0.5) * 2 * maxOffset;
    const randomY = (Math.random() - 0.5) * 2 * maxOffset;
    
    setNoBtnPos((prev) => ({
      x: randomX,
      y: randomY,
      count: prev.count + 1,
    }));
  };

  // Music toggler
  const toggleMusic = () => {
    playPop();
    if (isMusicPlaying) {
      stopAmbientMusic();
      setIsMusicPlaying(false);
    } else {
      startAmbientMusic();
      setIsMusicPlaying(true);
    }
  };

  // Clean up music on unmount
  useEffect(() => {
    return () => {
      stopAmbientMusic();
    };
  }, []);

  // Yes button click handler
  const handleYesClick = () => {
    setIsAccepted(true);
    playYesCelebration();

    // Trigger sweet heart explosion particles
    const newParticles: BurstParticle[] = Array.from({ length: 48 }).map((_, i) => {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 6 + 4;
      return {
        id: i,
        x: 0,
        y: 0,
        scale: Math.random() * 1.6 + 0.8,
        color: i % 3 === 0 ? '#ff4b72' : i % 3 === 1 ? '#2ecc71' : '#ffd700', // pink, green, gold
        angle,
        speed,
      };
    });
    setParticles(newParticles);

    // Auto start ambient music if not already playing to amplify celebration mood
    if (!isMusicPlaying) {
      startAmbientMusic();
      setIsMusicPlaying(true);
    }
  };

  // Particle physics updates
  useEffect(() => {
    if (particles.length > 0) {
      const interval = setInterval(() => {
        setParticles((prev) =>
          prev
            .map((p) => ({
              ...p,
              x: p.x + Math.cos(p.angle) * p.speed,
              y: p.y + Math.sin(p.angle) * p.speed + 1.4, // gravity pulls particles downwards
              scale: Math.max(0, p.scale - 0.025),
            }))
            .filter((p) => p.scale > 0)
        );
      }, 16);
      return () => clearInterval(interval);
    }
  }, [particles]);

  const handleReset = () => {
    playPop();
    setIsAccepted(false);
    setNoBtnPos({ x: 0, y: 0, count: 0 });
    setParticles([]);
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center p-4 overflow-hidden select-none">
      {/* Immersive romantic background matching the image */}
      <BackgroundHearts />

      {/* Floating utility bar for music control (elegant and unobtrusive) */}
      <div className="absolute top-4 right-4 z-50 flex flex-col items-end gap-3 max-w-[200px] sm:max-w-[240px]">
        {/* Top row with Trad Lens and Music Button */}
        <div className="flex items-center gap-2 flex-wrap justify-end">
          {/* Elegant "Trad Lens" brand badge */}
          <div className="flex items-center gap-1.5 py-1.5 px-3 bg-pink-500/15 backdrop-blur-md border border-pink-500/30 text-pink-300 rounded-full text-[10px] sm:text-[11px] font-black tracking-wider uppercase font-sans shadow-[0_0_15px_rgba(236,72,153,0.15)] select-none">
            <span className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-pulse"></span>
            <span>Trad Lens 📸</span>
          </div>
          <button
            onClick={toggleMusic}
            className="flex items-center gap-1.5 py-1.5 px-3 bg-black/40 hover:bg-black/60 active:scale-95 backdrop-blur-md rounded-full text-white border border-white/15 transition-all text-[10px] sm:text-xs font-semibold cursor-pointer"
          >
            {isMusicPlaying ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-pink-400 animate-pulse" />
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 text-gray-400" />
              </>
            )}
          </button>
        </div>

        {/* Proposing graphic directly below Trad Lens */}
        <motion.div
          initial={{ opacity: 0, y: 15, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.5, type: 'spring' }}
          className="relative group overflow-hidden rounded-2xl border border-pink-500/30 bg-zinc-950/80 p-1 shadow-[0_0_15px_rgba(236,72,153,0.2)] backdrop-blur-md w-28 sm:w-36"
        >
          <div className="relative aspect-square w-full overflow-hidden rounded-xl">
            <img 
              src="/src/assets/images/proposal_illustration_1783039114178.jpg" 
              alt="Boy proposing to a girl on his knees" 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-pink-950/40 via-transparent to-transparent opacity-80" />
          </div>
          <div className="mt-1 text-center pb-0.5">
            <p className="text-[8px] sm:text-[9px] font-black tracking-widest text-pink-300 uppercase font-sans animate-pulse">
              Forever Yours 💖
            </p>
          </div>
        </motion.div>
      </div>

      {/* Main container wrapper */}
      <main className="relative z-10 w-full max-w-4xl flex flex-col items-center justify-center text-center">
        <AnimatePresence mode="wait">
          {!isAccepted ? (
            <motion.div
              key="quiz-screen"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: 'spring', damping: 20 }}
              className="flex flex-col items-center justify-center w-full"
            >
              {/* Heading Text structured exactly like the image */}
              <div className="mb-12 md:mb-16 select-none max-w-3xl mx-auto px-4">
                <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-white tracking-wide text-stroke-bengali font-sans mb-4 select-none leading-tight">
                  আপনার জন্য একটা কথা আছে, শুনবেন প্লিজ?
                </h1>
                <p className="text-sm sm:text-xl md:text-2xl font-bold tracking-wide text-pink-100 font-sans text-stroke-subtitle select-none opacity-95 mb-1">
                  হ্যাঁ-তে ট্যাপ করুন! 👉❤️
                </p>
                <p className="text-[11px] sm:text-xs font-medium tracking-widest text-pink-200/60 font-sans select-none">
                  PLEASE TAP ON &quot;YES&quot; TO LISTEN
                </p>
              </div>

              {/* Dodging hint after a few attempts */}
              {noBtnPos.count >= 4 && (
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xs sm:text-sm font-semibold text-amber-300 drop-shadow-md mb-6 animate-pulse font-sans px-4"
                >
                  আরে! &quot;না&quot; বাটনটি তো ধরতেই পারছেন না! 😉 &quot;হ্যাঁ&quot; বাটন চাপুন! ❤️
                </motion.p>
              )}

              {/* Interactive Pill Buttons Area */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-10 min-h-[180px] w-full max-w-2xl px-4 relative">
                
                {/* YES BUTTON - Glossy green with a solid green heart */}
                <motion.button
                  onClick={handleYesClick}
                  whileHover={{ scale: 1.06, y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  className="glossy-green-btn w-full sm:w-[280px] h-[110px] rounded-[36px] flex items-center justify-center gap-4 cursor-pointer select-none outline-hidden"
                  id="yes-btn-main"
                >
                  {/* Large Green Solid Heart */}
                  <div className="w-14 h-14 rounded-full bg-linear-to-b from-[#baffdf] to-[#2ecc71] flex items-center justify-center shadow-md border-2 border-white/60">
                    <svg viewBox="0 0 24 24" fill="currentColor" className="text-[#105139] w-8 h-8 animate-pulse">
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                  </div>
                  {/* Bengali Text */}
                  <span className="text-white text-4xl sm:text-5xl font-black tracking-wide font-sans select-none pt-1">
                    হ্যাঁ
                  </span>
                </motion.button>

                {/* NO BUTTON - Glossy pink-red with a broken heart */}
                <motion.button
                  onMouseEnter={() => handleNoBtnHover()}
                  onTouchStart={(e) => handleNoBtnHover(e)}
                  onClick={() => handleNoBtnHover()}
                  animate={{ x: noBtnPos.x, y: noBtnPos.y }}
                  transition={{ type: 'spring', stiffness: 240, damping: 15 }}
                  className="glossy-red-btn w-full sm:w-[280px] h-[110px] rounded-[36px] flex items-center justify-center gap-4 cursor-pointer select-none touch-none outline-hidden"
                  id="no-btn-main"
                >
                  {/* Broken Heart Container */}
                  <div className="w-14 h-14 rounded-full bg-linear-to-b from-[#ffd3d5] to-[#e74c3c] flex items-center justify-center shadow-md border-2 border-white/60 relative">
                    <svg viewBox="0 0 24 24" fill="currentColor" className="text-[#6d131a] w-8 h-8">
                      {/* Broken heart shapes */}
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09L12 10l2-4.91C15.09 3.81 16.76 3 18.5 3 21.58 3 24 5.42 24 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                    {/* The crack indicator */}
                    <div className="absolute inset-0 flex items-center justify-center text-[#ffeaeb] text-xl font-bold select-none">
                      ⚡
                    </div>
                  </div>
                  {/* Bengali Text */}
                  <span className="text-white text-4xl sm:text-5xl font-black tracking-wide font-sans select-none pt-1">
                    না
                  </span>
                </motion.button>

              </div>
            </motion.div>
          ) : (
            /* Celebration Overlay screen featuring the cinematic uploader & confession lyric player */
            <motion.div
              key="celebration-screen"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full relative z-10"
            >
              {/* Falling sweet visual notes */}
              {particles.map((p) => (
                <span
                  key={p.id}
                  className="fixed pointer-events-none z-50 text-2xl filter drop-shadow-[0_2px_4px_rgba(255,100,150,0.5)] transition-all"
                  style={{
                    left: `calc(50vw + ${p.x}px)`,
                    top: `calc(40vh + ${p.y}px)`,
                    transform: `scale(${p.scale})`,
                    color: p.color,
                  }}
                >
                  ❤️
                </span>
              ))}

              {/* The Cinematic Video Confession Player */}
              <ConfessionVideoPlayer onBack={handleReset} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Decorative tiny footer credit (Clean, subtle, matches the original layout) */}
      <footer className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 text-[11px] text-pink-200/40 font-sans tracking-widest uppercase">
        AMORE • ALL RIGHTS RESERVED
      </footer>
    </div>
  );
}
