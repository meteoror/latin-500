"use client"

import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, Shuffle, BookOpen } from "lucide-react";
import { DCC_LATIN } from "@/lib/words";

const categories = [
  { label: "All Cards", range: [0, DCC_LATIN.length] },
  { label: "1–100", range: [0, 100] },
  { label: "101–200", range: [100, 200] },
  { label: "201–300", range: [200, 300] },
  { label: "301–400", range: [300, 400] },
  { label: "401–500", range: [400, DCC_LATIN.length] },
];

function shuffle(arr: number[]) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function Home() {
  const [catIdx, setCatIdx] = useState(0);
  const [deck, setDeck] = useState(() => DCC_LATIN.slice(0, DCC_LATIN.length).map((c, i) => i));
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);
  const [showLatin, setShowLatin] = useState(true); // front = Latin, back = English

  const buildDeck = useCallback((cIdx: number, shuffled: boolean) => {
    const [s, e] = categories[cIdx as number].range;
    const indices = Array.from({ length: e - s }, (_, i) => s + i);
    return shuffled ? shuffle(indices) : indices;
  }, []);

  useEffect(() => {
    setDeck(buildDeck(catIdx, isShuffled));
    setPos(0);
    setFlipped(false);
  }, [catIdx, isShuffled, buildDeck]);

  const go = (dir: number) => {
    if (transitioning) return;
    const next = pos + dir;
    if (next < 0 || next >= deck.length) return;
    setTransitioning(true);
    setTimeout(() => {
      setFlipped(false);
      setPos(next);
      setTransitioning(false);
    }, 160);
  };

  const handleFlip = () => setFlipped(f => !f);

  const handleShuffle = () => setIsShuffled(s => !s);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {  // also use KeyboardEvent instead of the inline type
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); handleFlip(); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [pos, deck.length, transitioning, go, handleFlip]);  // ← add go and handleFlip

  const card = DCC_LATIN[deck[pos]];
  const front = showLatin ? card[0] : card[1];
  const back = showLatin ? card[1] : card[0];

  return (
    <div className="min-h-screen flex flex-col items-center justify-start py-8 px-4"
      style={{ background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)" }}>

      {/* Header */}
      <div className="text-center mb-6">
        <div className="flex items-center justify-center gap-2 mb-1">
          <BookOpen size={22} className="text-yellow-400" />
          <h1 className="text-2xl font-bold text-white tracking-wide">DCC Latin Vocabulary</h1>
        </div>
        <p className="text-blue-300 text-sm">Top 500 Words · Diederich Core Corpus</p>
      </div>

      {/* Category selector */}
      <div className="flex flex-wrap gap-2 justify-center mb-6">
        {categories.map((c, i) => (
          <button key={i} onClick={() => setCatIdx(i)}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
              catIdx === i
                ? "bg-yellow-400 text-gray-900"
                : "bg-white/10 text-white/70 hover:bg-white/20"
            }`}>
            {c.label}
          </button>
        ))}
      </div>

      {/* Card */}
      <div className="w-full max-w-xl mb-6" style={{ perspective: "1000px" }}>
        <div
          onClick={handleFlip}
          className="relative w-full cursor-pointer select-none"
          style={{
            height: "240px",
            transformStyle: "preserve-3d",
            transition: "transform 0.55s cubic-bezier(.4,2,.6,1)",
            transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
            opacity: transitioning ? 0 : 1,
          }}
        >
          {/* Front */}
          <div className="absolute inset-0 rounded-2xl flex flex-col items-center justify-center p-8 shadow-2xl"
            style={{
              backfaceVisibility: "hidden",
              background: "linear-gradient(135deg, #e8e0f7 0%, #f5f0ff 100%)",
            }}>
            <div className="text-xs font-semibold uppercase tracking-widest text-purple-400 mb-3">
              {showLatin ? "Latin" : "English"}
            </div>
            <div className="text-3xl font-bold text-gray-800 text-center leading-snug">{front}</div>
            <div className="mt-5 text-gray-400 text-xs">click or ↑↓ to flip</div>
          </div>
          {/* Back */}
          <div className="absolute inset-0 rounded-2xl flex flex-col items-center justify-center p-8 shadow-2xl"
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
              background: "linear-gradient(135deg, #0f3460 0%, #1a1a5e 100%)",
            }}>
            <div className="text-xs font-semibold uppercase tracking-widest text-blue-300 mb-3">
              {showLatin ? "English" : "Latin"}
            </div>
            <div className="text-2xl font-semibold text-white text-center leading-relaxed">{back}</div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4 mb-4">
        <button onClick={() => go(-1)} disabled={pos === 0}
          className={`p-3 rounded-full transition-all ${pos === 0 ? "bg-white/10 text-white/30 cursor-not-allowed" : "bg-white/20 text-white hover:bg-white/30"}`}>
          <ChevronLeft size={22} />
        </button>
        <span className="text-white font-medium text-lg w-28 text-center">
          {pos + 1} / {deck.length}
        </span>
        <button onClick={() => go(1)} disabled={pos === deck.length - 1}
          className={`p-3 rounded-full transition-all ${pos === deck.length - 1 ? "bg-white/10 text-white/30 cursor-not-allowed" : "bg-white/20 text-white hover:bg-white/30"}`}>
          <ChevronRight size={22} />
        </button>
      </div>

      {/* Progress bar */}
      <div className="w-full max-w-xl h-1.5 bg-white/10 rounded-full mb-5 overflow-hidden">
        <div className="h-full bg-yellow-400 rounded-full transition-all"
          style={{ width: `${((pos + 1) / deck.length) * 100}%` }} />
      </div>

      {/* Options */}
      <div className="flex gap-3 flex-wrap justify-center">
        <button onClick={handleShuffle}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
            isShuffled ? "bg-yellow-400 text-gray-900" : "bg-white/10 text-white/80 hover:bg-white/20"
          }`}>
          <Shuffle size={15} /> {isShuffled ? "Shuffled" : "Shuffle"}
        </button>
        <button onClick={() => setShowLatin(l => !l)}
          className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium bg-white/10 text-white/80 hover:bg-white/20 transition-all">
          {showLatin ? "Latin → English" : "English → Latin"}
        </button>
      </div>
    </div>
  );
}
