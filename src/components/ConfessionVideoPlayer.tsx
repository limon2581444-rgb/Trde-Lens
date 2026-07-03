import { useState, useRef, useEffect, ChangeEvent, DragEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Upload, Film, Heart, Trash2 } from 'lucide-react';
import { playPop, stopAmbientMusic } from '../utils/audio';

interface Subtitle {
  time: number;
  text: string;
}

const SUBTITLES: Subtitle[] = [
  { time: 0, text: "জানেন, অনেকবার ভেবেছি এই কথাগুলো বলব কি না। 🌸" },
  { time: 4, text: "তারপর মনে হলো, কিছু অনুভূতি চেপে রাখার চেয়ে বলে দেওয়াই ভালো। ✨" },
  { time: 9, text: "আপনার সঙ্গে কথা বলার পর থেকে আমার দিনগুলো যেন একটু অন্যরকম হয়ে গেছে। 💕" },
  { time: 15, text: "আগে যেখানে সময় কাটত শুধু কাজ আর ট্রেডিং নিয়ে... 📊📉" },
  { time: 20, text: "এখন মাঝেমধ্যেই মনে হয় আপনি কেমন আছেন, কী করছেন... 🤔" },
  { time: 25, text: "আপনার সঙ্গে আরেকটু কথা বলতে পারলে কত ভালো লাগত! 😊" },
  { time: 31, text: "আমি জানি, কারও জীবনে নিজের জন্য একটা জায়গা তৈরি করতে সময় লাগে। ⏳" },
  { time: 37, text: "তাই আমি কোনো তাড়াহুড়ো করতে চাই না, কোনো চাপও দিতে চাই না। 🕊️" },
  { time: 43, text: "শুধু চাই, আপনি আমাকে একজন ভালো মানুষ হিসেবে চিনুন। ❤️" },
  { time: 48, text: "আমি আপনাকে বড় বড় প্রতিশ্রুতি দিতে চাই না। শুধু এটুকু বলতে পারি... 🤝" },
  { time: 54, text: "যদি কোনোদিন আমার ওপর ভরসা করেন, তাহলে সেই ভরসার মর্যাদা রাখার সর্বোচ্চ চেষ্টা করব। 💫" },
  { time: 61, text: "আপনার হাসিটা আমার কাছে অনেক মূল্যবান, আর আপনার সম্মান আমার কাছে সব সময় সবার আগে থাকবে। 👑" },
  { time: 69, text: "হয়তো আমি পারফেক্ট নই, কিন্তু আমি সত্যি বলছি... 🥺" },
  { time: 73, text: "আপনার সঙ্গে কথা বললে মনটা অনেক শান্ত হয়ে যায়। 🕊️" },
  { time: 78, text: "আপনি আমার কাছে ধীরে ধীরে খুব বিশেষ একজন মানুষ হয়ে উঠেছেন।💖" },
  { time: 83, text: "যদি আপনারও কখনো মনে হয়, আমরা একে অপরকে আরও ভালোভাবে জানতে পারি... 💞" },
  { time: 89, text: "তাহলে আমি খুব খুশি হব! 🥰" },
  { time: 93, text: "আর যদি আপনার অনুভূতি আলাদা হয়, তবুও আমি আপনার সিদ্ধান্তকে সম্মান করব। 🙏" },
  { time: 99, text: "শেষে শুধু একটা কথাই বলব—" },
  { time: 103, text: "আপনি আমার জীবনে আসার পর বুঝেছি, কিছু মানুষ না চাইতেও খুব আপন হয়ে যায়। ❤️💫" }
];

const DB_NAME = 'confession_video_db';
const STORE_NAME = 'videos';
const DB_VERSION = 1;

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
  });
}

async function saveVideoToDB(blob: Blob, name: string): Promise<void> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put({ blob, name }, 'current_video');
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  } catch (err) {
    console.error('Failed to save video to IndexedDB:', err);
  }
}

async function loadVideoFromDB(): Promise<{ blob: Blob; name: string } | null> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get('current_video');
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result || null);
    });
  } catch (err) {
    console.error('Failed to load video from IndexedDB:', err);
    return null;
  }
}

async function clearVideoFromDB(): Promise<void> {
  try {
    const db = await openDB();
    return new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete('current_video');
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  } catch (err) {
    console.error('Failed to clear video from IndexedDB:', err);
  }
}

interface ConfessionVideoPlayerProps {
  onBack: () => void;
}

export default function ConfessionVideoPlayer({ onBack }: ConfessionVideoPlayerProps) {
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [videoName, setVideoName] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(110); // Simulated 110s video length
  const [isMuted, setIsMuted] = useState(false);
  const [isVirtualMode, setIsVirtualMode] = useState(true); // Default to virtual mode if no video file selected
  const [showUnmutePrompt, setShowUnmutePrompt] = useState(false);
  const [isDbLoading, setIsDbLoading] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const timerRef = useRef<any>(null);

  // Load saved video from IndexedDB on mount
  useEffect(() => {
    let activeUrl: string | null = null;
    const initSavedVideo = async () => {
      setIsDbLoading(true);
      const saved = await loadVideoFromDB();
      if (saved) {
        activeUrl = URL.createObjectURL(saved.blob);
        setVideoSrc(activeUrl);
        setVideoName(saved.name);
        setIsVirtualMode(false);
        setIsMuted(false); // Play unmuted because the user clicked 'Yes' (gesture is active)
        setShowUnmutePrompt(false);
        setIsPlaying(true); // Attempt auto-play
      }
      setIsDbLoading(false);
    };
    initSavedVideo();

    return () => {
      if (activeUrl) {
        URL.revokeObjectURL(activeUrl);
      }
    };
  }, []);

  // Handle local video upload
  const handleVideoFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      playPop();
      stopAmbientMusic(); // Stop app background music
      const url = URL.createObjectURL(file);
      setVideoSrc(url);
      setVideoName(file.name);
      setIsVirtualMode(false);
      setIsMuted(false); // Enable video sound by default
      setShowUnmutePrompt(false);
      setIsPlaying(true); // Auto-play on select
      setCurrentTime(0);

      // Persist the video in IndexedDB
      saveVideoToDB(file, file.name);
    }
  };

  // Drag and drop video
  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('video/')) {
      playPop();
      stopAmbientMusic(); // Stop app background music
      const url = URL.createObjectURL(file);
      setVideoSrc(url);
      setVideoName(file.name);
      setIsVirtualMode(false);
      setIsMuted(false); // Enable video sound by default
      setShowUnmutePrompt(false);
      setIsPlaying(true); // Auto-play on drop
      setCurrentTime(0);

      // Persist the video in IndexedDB
      saveVideoToDB(file, file.name);
    }
  };

  // Toggle Play / Pause
  const togglePlay = () => {
    playPop();
    if (isVirtualMode) {
      setIsPlaying(!isPlaying);
    } else if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        stopAmbientMusic(); // Stop background track
        videoRef.current.play()
          .then(() => {
            setIsPlaying(true);
            if (isMuted) {
              setShowUnmutePrompt(true);
            } else {
              setShowUnmutePrompt(false);
            }
          })
          .catch((err) => {
            console.warn("Video play interrupted unmuted, trying muted...", err);
            if (videoRef.current) {
              videoRef.current.muted = true;
              videoRef.current.play().then(() => {
                setIsPlaying(true);
                setIsMuted(true);
                setShowUnmutePrompt(true);
              }).catch((err2) => console.error("Play failed completely", err2));
            }
          });
      }
    }
  };

  // Handle explicit unmute tap
  const handleVideoTap = () => {
    playPop();
    if (showUnmutePrompt) {
      if (videoRef.current) {
        videoRef.current.muted = false;
        videoRef.current.volume = 1.0;
        setIsMuted(false);
        setShowUnmutePrompt(false);
        videoRef.current.play()
          .then(() => setIsPlaying(true))
          .catch((e) => console.log(e));
      }
    } else {
      togglePlay();
    }
  };

  // Restart video / virtual player
  const handleRestart = () => {
    playPop();
    setCurrentTime(0);
    if (!isVirtualMode && videoRef.current) {
      videoRef.current.currentTime = 0;
      if (isPlaying) {
        stopAmbientMusic();
        videoRef.current.play().catch((err) => console.log(err));
      }
    }
  };

  // Toggle Mute
  const toggleMute = () => {
    playPop();
    const nextMute = !isMuted;
    if (videoRef.current) {
      videoRef.current.muted = nextMute;
      videoRef.current.volume = 1.0;
      if (!nextMute) {
        // Double check audio is playing and not blocked
        videoRef.current.play().catch((err) => {
          console.warn("Audio play prevented during unmute:", err);
        });
      }
    }
    setIsMuted(nextMute);
    if (!nextMute) {
      setShowUnmutePrompt(false);
    }
  };

  // Sync virtual timer
  useEffect(() => {
    if (isVirtualMode && isPlaying) {
      timerRef.current = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= duration) {
            setIsPlaying(false);
            clearInterval(timerRef.current);
            return 0;
          }
          return prev + 0.1;
        });
      }, 100);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, isVirtualMode, duration]);

  // Sync HTML5 video playback state & unmuted controls
  useEffect(() => {
    if (!isVirtualMode && videoRef.current) {
      videoRef.current.muted = isMuted;
      videoRef.current.volume = 1.0; // Ensure maximum output volume
      
      if (isPlaying) {
        stopAmbientMusic(); // Stop overlay app synth to avoid double sounds
        
        // Only call .play() if the video is actually paused or not yet playing
        if (videoRef.current.paused) {
          const playPromise = videoRef.current.play();
          if (playPromise !== undefined) {
            playPromise.then(() => {
              if (isMuted) {
                setShowUnmutePrompt(true);
              } else {
                setShowUnmutePrompt(false);
              }
            }).catch((err) => {
              console.warn("Autoplay was prevented or delayed unmuted, retrying muted...", err);
              if (videoRef.current) {
                videoRef.current.muted = true;
                videoRef.current.play().then(() => {
                  setIsMuted(true);
                  setShowUnmutePrompt(true);
                }).catch((err2) => {
                  console.error("Muted play failed as well", err2);
                });
              }
            });
          }
        } else {
          // If already playing, just update showUnmutePrompt based on current isMuted state
          if (!isMuted) {
            setShowUnmutePrompt(false);
          }
        }
      } else {
        if (!videoRef.current.paused) {
          videoRef.current.pause();
        }
      }
    }
  }, [isPlaying, isVirtualMode, videoSrc, isMuted]);

  // Sync real video timer
  const handleVideoTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleVideoLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration || 110);
      videoRef.current.muted = isMuted;
      videoRef.current.volume = 1.0;
    }
  };

  const handleVideoEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  // Find active subtitle
  const getActiveSubtitle = () => {
    let active = SUBTITLES[0].text;
    for (let i = 0; i < SUBTITLES.length; i++) {
      if (currentTime >= SUBTITLES[i].time) {
        active = SUBTITLES[i].text;
      }
    }
    return active;
  };

  // Clean up object URL
  useEffect(() => {
    return () => {
      if (videoSrc) {
        URL.revokeObjectURL(videoSrc);
      }
    };
  }, [videoSrc]);

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-6 select-none">
      
      {/* Cinema Frame Wrapper */}
      <div className="relative bg-black/65 backdrop-blur-lg border-2 border-amber-300/40 rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.8)]">
        
        {/* Decorative corner lights */}
        <div className="absolute top-2 left-2 w-2 h-2 rounded-full bg-red-500/80 animate-ping z-20" />
        <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-green-500/80 animate-ping z-20" />
        
        {/* Title Overlay */}
        <div className="absolute top-0 inset-x-0 bg-gradient-to-b from-black/80 to-transparent p-4 flex justify-between items-center z-20">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-pink-500 fill-pink-500 animate-pulse-heart" />
            <span className="text-xs sm:text-sm font-bold text-pink-100 tracking-wider font-sans">
              {isVirtualMode ? "স্পেশাল রিদমিক কনফেশন 🎵" : `প্লে হচ্ছে: ${videoName.slice(0, 20)}...`}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {videoSrc && (
              <button
                onClick={() => {
                  playPop();
                  setShowDeleteConfirm(true);
                }}
                className="text-[10px] font-bold py-1 px-2.5 bg-red-500/25 hover:bg-red-500/40 text-red-200 border border-red-500/30 rounded-full transition-all cursor-pointer animate-pulse"
              >
                ডিলিট 🗑️
              </button>
            )}
            {videoSrc && (
              <button
                onClick={() => {
                  playPop();
                  setIsVirtualMode(!isVirtualMode);
                  setIsPlaying(false);
                  setCurrentTime(0);
                }}
                className="text-[10px] font-bold py-1 px-2.5 bg-pink-500/20 hover:bg-pink-500/40 text-pink-200 border border-pink-400/30 rounded-full transition-all cursor-pointer"
              >
                {isVirtualMode ? "ভিডিও মোড" : "ভার্চুয়াল মোড"}
              </button>
            )}
          </div>
        </div>

        {/* Video / Visual Screen Area */}
        <div className="relative aspect-video w-full flex items-center justify-center bg-zinc-950">
          
          {isVirtualMode ? (
            /* VIRTUAL ANIMATED CONFESSION SCREEN */
            <div className="relative w-full h-full flex flex-col items-center justify-center px-6 overflow-hidden">
              
              {/* Dynamic pulse background rings */}
              <div className="absolute inset-0 flex items-center justify-center opacity-30">
                <div className="w-64 h-64 border-2 border-pink-500/20 rounded-full animate-ping" />
                <div className="w-48 h-48 border border-pink-500/30 rounded-full animate-pulse-heart absolute" />
              </div>

              {/* Animated Floating Hearts */}
              <AnimatePresence>
                {isPlaying && (
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.8, 0.4] }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className="absolute text-pink-500/10 pointer-events-none"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-80 h-80">
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Central Lyric text with stunning fade transition */}
              <div className="relative z-10 text-center max-w-lg">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={getActiveSubtitle()}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.5 }}
                    className="text-xl sm:text-2xl md:text-3xl font-extrabold text-stroke-bengali text-white font-sans leading-relaxed tracking-wide px-4 drop-shadow-lg"
                  >
                    {getActiveSubtitle()}
                  </motion.p>
                </AnimatePresence>
              </div>

              {/* Ambient visual notes when paused */}
              {!isPlaying && currentTime === 0 && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/45 backdrop-blur-xs">
                  <motion.button
                    onClick={togglePlay}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-pink-500/95 hover:bg-pink-600 text-white flex items-center justify-center shadow-[0_0_25px_rgba(236,72,153,0.5)] border-2 border-white/50 cursor-pointer mb-3"
                  >
                    <Play className="w-8 h-8 fill-current ml-1 text-white" />
                  </motion.button>
                  <p className="text-xs sm:text-sm text-pink-200/90 font-bold tracking-wider animate-pulse font-sans">
                    মিউজিকসহ পুরো কনফেশন শুনতে প্লে করুন ▶️
                  </p>
                </div>
              )}
            </div>
          ) : (
            /* PHYSICAL VIDEO PLAYER SCREEN */
            <div className="relative w-full h-full flex items-center justify-center">
              {videoSrc && (
                <video
                  ref={videoRef}
                  src={videoSrc}
                  className="w-full h-full object-contain cursor-pointer"
                  onTimeUpdate={handleVideoTimeUpdate}
                  onLoadedMetadata={handleVideoLoadedMetadata}
                  onEnded={handleVideoEnded}
                  onClick={handleVideoTap}
                  muted={isMuted}
                  playsInline
                />
              )}

              {/* Subtitles Overlay synchronized on the video screen */}
              {isPlaying && (
                <div className="absolute bottom-12 inset-x-0 text-center pointer-events-none px-4 z-20">
                  <span className="inline-block py-1.5 px-4 rounded-xl bg-black/75 border border-white/10 text-sm sm:text-lg font-bold text-white font-sans tracking-wide drop-shadow-md">
                    {getActiveSubtitle()}
                  </span>
                </div>
              )}

              {/* Unmute Prompt Overlay */}
              {showUnmutePrompt && (
                <div 
                  onClick={handleVideoTap}
                  className="absolute inset-0 bg-black/60 backdrop-blur-xs flex flex-col items-center justify-center cursor-pointer z-30 p-4"
                >
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: [1, 1.05, 1], opacity: 1 }}
                    transition={{ repeat: Infinity, duration: 1.8 }}
                    className="flex flex-col items-center gap-3 bg-pink-600/95 hover:bg-pink-600 border-2 border-white/40 p-5 rounded-2xl shadow-xl text-center max-w-xs"
                  >
                    <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-pink-600 shadow-md">
                      <Volume2 className="w-7 h-7 animate-bounce text-pink-600" />
                    </div>
                    <div>
                      <h4 className="text-white font-extrabold text-sm sm:text-base font-sans leading-tight">
                        ভিডিওর সাউন্ড চালু করুন 🔊
                      </h4>
                      <p className="text-pink-100 text-[11px] font-semibold font-sans mt-1.5">
                        ব্রাউজারের সিকিউরিটির কারণে সাউন্ড বন্ধ আছে। এখানে চাপ দিয়ে Liam-এর মিষ্টি ভয়েস শুনুন! ❤️
                      </p>
                    </div>
                  </motion.div>
                </div>
              )}

              {/* Big Play button on video pause */}
              {!isPlaying && !showUnmutePrompt && !showDeleteConfirm && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/35 cursor-pointer" onClick={togglePlay}>
                  <div className="w-16 h-16 rounded-full bg-pink-500/90 hover:bg-pink-600 text-white flex items-center justify-center shadow-lg border-2 border-white/40">
                    <Play className="w-8 h-8 fill-current ml-1" />
                  </div>
                </div>
              )}

              {/* State-based custom delete confirmation overlay */}
              {showDeleteConfirm && (
                <div className="absolute inset-0 bg-black/85 backdrop-blur-md flex flex-col items-center justify-center cursor-default z-40 p-4">
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-zinc-900/95 border-2 border-red-500/50 p-5 rounded-2xl shadow-2xl text-center max-w-sm flex flex-col items-center gap-3"
                  >
                    <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center text-red-500 shadow-inner">
                      <Trash2 className="w-6 h-6 animate-pulse text-red-500" />
                    </div>
                    <div>
                      <h4 className="text-white font-extrabold text-sm sm:text-base font-sans">
                        ভিডিওটি মুছে ফেলতে চান? 🗑️
                      </h4>
                      <p className="text-zinc-400 text-[11px] sm:text-xs font-semibold font-sans mt-1">
                        আপনার ফোনে সংরক্ষিত কনফেশন ভিডিওটি ডিলিট হয়ে যাবে। আপনি কি নিশ্চিত?
                      </p>
                    </div>
                    <div className="flex items-center gap-3 w-full mt-1">
                      <button
                        onClick={() => {
                          playPop();
                          setShowDeleteConfirm(false);
                        }}
                        className="flex-1 py-1.5 px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold rounded-xl border border-zinc-700 transition-all text-xs cursor-pointer"
                      >
                        না, থাক ❌
                      </button>
                      <button
                        onClick={async () => {
                          playPop();
                          await clearVideoFromDB();
                          setVideoSrc(null);
                          setVideoName('');
                          setIsVirtualMode(true);
                          setIsPlaying(false);
                          setCurrentTime(0);
                          setShowDeleteConfirm(false);
                        }}
                        className="flex-1 py-1.5 px-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl border border-red-500/40 shadow-lg shadow-red-600/20 transition-all text-xs cursor-pointer animate-pulse"
                      >
                        হ্যাঁ, ডিলিট করুন 🗑️
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Media Controller Bar */}
        <div className="bg-zinc-900 border-t border-zinc-800 p-4 flex flex-col gap-3">
          
          {/* Timeline slider progress */}
          <div className="flex items-center gap-3 w-full">
            <span className="text-[10px] font-mono text-zinc-400">
              {formatTime(currentTime)}
            </span>
            <div className="relative flex-1 h-1.5 bg-zinc-700 rounded-full overflow-hidden cursor-pointer">
              <div 
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-pink-500 to-rose-400 rounded-full"
                style={{ width: `${(currentTime / duration) * 100}%` }}
              />
            </div>
            <span className="text-[10px] font-mono text-zinc-400">
              {formatTime(duration)}
            </span>
          </div>

          {/* Action buttons */}
          <div className="flex justify-between items-center">
            
            <div className="flex items-center gap-3">
              {/* Play/Pause Button */}
              <button
                onClick={togglePlay}
                className="w-10 h-10 rounded-full bg-pink-500/10 hover:bg-pink-500/20 active:scale-95 text-pink-400 flex items-center justify-center border border-pink-500/20 cursor-pointer transition-all"
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5 fill-current" />
                ) : (
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                )}
              </button>

              {/* Restart Button */}
              <button
                onClick={handleRestart}
                className="w-10 h-10 rounded-full bg-zinc-800 hover:bg-zinc-700 active:scale-95 text-zinc-300 flex items-center justify-center border border-zinc-700 cursor-pointer transition-all"
                title="পুনরায় শুরু করুন"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            {/* Mute toggle for video mode */}
            {!isVirtualMode && (
              <div className="flex items-center gap-1.5">
                {isMuted && (
                  <span className="text-[10px] font-extrabold text-rose-400 animate-pulse font-sans">
                    সাউন্ড অন করুন 🔊
                  </span>
                )}
                <button
                  onClick={toggleMute}
                  className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
                    isMuted 
                      ? "bg-rose-500/25 border-rose-500/40 text-rose-400 scale-105 animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.4)] hover:bg-rose-500/40" 
                      : "bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border-zinc-700"
                  }`}
                  title={isMuted ? "সাউন্ড চালু করুন" : "সাউন্ড বন্ধ করুন"}
                >
                  {isMuted ? (
                    <VolumeX className="w-4 h-4 text-rose-400" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-emerald-400" />
                  )}
                </button>
              </div>
            )}

          </div>

        </div>
      </div>

      {/* Upload area below for custom video files - only shown if no video is currently loaded */}
      {!videoSrc && (
        <div 
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className="relative bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 text-center flex flex-col items-center gap-3 transition-all hover:bg-white/10"
        >
          <div className="w-12 h-12 rounded-full bg-pink-500/15 flex items-center justify-center text-pink-400">
            <Upload className="w-6 h-6 animate-bounce" />
          </div>
          <div>
            <h4 className="text-sm sm:text-base font-bold text-white font-sans">
              আপনার কাছে কি কোনো ভিডিও ফাইল আছে? 🎬
            </h4>
            <p className="text-xs text-pink-100/70 font-medium font-sans mt-1">
              ভিডিওটি দেখতে আপনার ডিভাইস থেকে ফাইলটি ড্র্যাগ করুন বা নিচে ক্লিক করে সিলেক্ট করুন।
            </p>
          </div>

          <label className="inline-flex items-center gap-2 py-2 px-5 bg-pink-500 hover:bg-pink-600 active:scale-95 text-white font-bold text-xs rounded-full cursor-pointer shadow-md transition-all">
            <Film className="w-4 h-4" />
            <span>ভিডিও ফাইল সিলেক্ট করুন 📂</span>
            <input 
              type="file" 
              accept="video/*" 
              className="hidden" 
              onChange={handleVideoFileChange} 
            />
          </label>
        </div>
      )}

      {/* Go Back button */}
      <button
        onClick={() => {
          playPop();
          onBack();
        }}
        className="w-fit mx-auto py-2.5 px-6 bg-white/10 hover:bg-white/20 active:scale-95 text-white border border-white/20 rounded-full font-bold text-xs tracking-wider transition-all cursor-pointer"
      >
        একটু পেছনে ফিরুন ⏮️
      </button>

    </div>
  );
}

// Helpers
function formatTime(seconds: number): string {
  const min = Math.floor(seconds / 60);
  const sec = Math.floor(seconds % 60);
  return `${min}:${sec < 10 ? '0' : ''}${sec}`;
}
