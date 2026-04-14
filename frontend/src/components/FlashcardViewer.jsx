/**
 * FlashcardViewer.jsx
 * Interactive flashcard component with 3D flip animation.
 * Features: Next, Previous, Shuffle, Progress tracker.
 */

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaChevronLeft, FaChevronRight, FaRandom, FaSync, FaLayerGroup } from 'react-icons/fa';

const FlashcardViewer = ({ flashcards = [] }) => {
    const [deck, setDeck] = useState([...flashcards]);
    const [index, setIndex] = useState(0);
    const [flipped, setFlipped] = useState(false);
    const [direction, setDirection] = useState(1); // 1 = forward, -1 = backward

    const current = deck[index];

    const goNext = useCallback(() => {
        if (index >= deck.length - 1) return;
        setFlipped(false);
        setDirection(1);
        setTimeout(() => setIndex(i => i + 1), 150);
    }, [index, deck.length]);

    const goPrev = useCallback(() => {
        if (index <= 0) return;
        setFlipped(false);
        setDirection(-1);
        setTimeout(() => setIndex(i => i - 1), 150);
    }, [index]);

    const shuffle = () => {
        const shuffled = [...deck].sort(() => Math.random() - 0.5);
        setDeck(shuffled);
        setIndex(0);
        setFlipped(false);
    };

    const reset = () => {
        setDeck([...flashcards]);
        setIndex(0);
        setFlipped(false);
    };

    if (!deck.length) {
        return (
            <div className="flex flex-col items-center justify-center p-20 gap-4 opacity-30">
                <FaLayerGroup className="text-6xl" />
                <p className="font-black text-xl italic uppercase tracking-tighter">No flashcards available</p>
            </div>
        );
    }

    return (
        <div className="space-y-10 animate-in fade-in duration-700">
            {/* Progress Bar */}
            <div className="flex items-center gap-6">
                <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest shrink-0">
                    CARD {index + 1} / {deck.length}
                </span>
                <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                        className="h-full bg-[#23A859] rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${((index + 1) / deck.length) * 100}%` }}
                        transition={{ ease: 'easeOut', duration: 0.4 }}
                    />
                </div>
                <div className="flex gap-2 shrink-0">
                    <button
                        onClick={shuffle}
                        title="Shuffle"
                        className="w-9 h-9 bg-white/5 rounded-lg flex items-center justify-center text-gray-600 hover:text-white hover:bg-white/10 transition-all"
                    >
                        <FaRandom className="text-xs" />
                    </button>
                    <button
                        onClick={reset}
                        title="Reset"
                        className="w-9 h-9 bg-white/5 rounded-lg flex items-center justify-center text-gray-600 hover:text-white hover:bg-white/10 transition-all"
                    >
                        <FaSync className="text-xs" />
                    </button>
                </div>
            </div>

            {/* Card */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={index}
                    initial={{ opacity: 0, x: direction * 60 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: direction * -60 }}
                    transition={{ type: 'spring', damping: 20, stiffness: 200 }}
                    className="relative h-80 cursor-pointer select-none"
                    onClick={() => setFlipped(f => !f)}
                    style={{ perspective: '1200px' }}
                >
                    <motion.div
                        className="relative w-full h-full"
                        animate={{ rotateY: flipped ? 180 : 0 }}
                        transition={{ duration: 0.5, type: 'spring', damping: 18 }}
                        style={{ transformStyle: 'preserve-3d' }}
                    >
                        {/* Front */}
                        <div
                            className="absolute inset-0 bg-[#0a0a0a] border border-white/10 rounded-2xl p-12 flex flex-col items-center justify-center gap-6 shadow-2xl hover:border-[#23A859]/30 transition-colors"
                            style={{ backfaceVisibility: 'hidden' }}
                        >
                            <span className="text-[9px] font-black text-[#23A859] uppercase tracking-[0.4em]">QUESTION — CLICK TO FLIP</span>
                            <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter text-center leading-tight">
                                {current?.question}
                            </h3>
                        </div>

                        {/* Back */}
                        <div
                            className="absolute inset-0 bg-[#23A859] rounded-2xl p-12 flex flex-col items-center justify-center gap-6 shadow-2xl"
                            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                        >
                            <span className="text-[9px] font-black text-black/50 uppercase tracking-[0.4em]">ANSWER</span>
                            <p className="text-xl font-bold text-black italic tracking-tight text-center leading-relaxed">
                                {current?.answer}
                            </p>
                        </div>
                    </motion.div>
                </motion.div>
            </AnimatePresence>

            {/* Navigation */}
            <div className="flex items-center justify-center gap-6">
                <button
                    onClick={goPrev}
                    disabled={index === 0}
                    className="flex items-center gap-3 px-8 py-4 bg-white/5 border border-white/10 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-white/10 transition-all disabled:opacity-20 disabled:cursor-not-allowed"
                >
                    <FaChevronLeft /> PREVIOUS
                </button>
                <div className="flex gap-2">
                    {deck.map((_, i) => (
                        <button
                            key={i}
                            onClick={() => { setFlipped(false); setIndex(i); }}
                            className={`w-2 h-2 rounded-full transition-all ${i === index ? 'bg-[#23A859] scale-125' : 'bg-white/20 hover:bg-white/40'}`}
                        />
                    ))}
                </div>
                <button
                    onClick={goNext}
                    disabled={index === deck.length - 1}
                    className="flex items-center gap-3 px-8 py-4 bg-[#23A859] text-black rounded-xl font-black text-[10px] uppercase tracking-widest hover:opacity-90 transition-all disabled:opacity-20 disabled:cursor-not-allowed"
                >
                    NEXT <FaChevronRight />
                </button>
            </div>
        </div>
    );
};

export default FlashcardViewer;
