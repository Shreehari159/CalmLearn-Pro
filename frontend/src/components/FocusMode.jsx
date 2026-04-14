import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPlay, FaPause, FaUndo, FaExpand, FaCompress, FaCheckCircle, FaBolt, FaChevronRight } from 'react-icons/fa';
import GlassCard from './GlassCard';
import api from '../services/api';
import toast from 'react-hot-toast';

const FocusMode = () => {
    const [isActive, setIsActive] = useState(false);
    const [isPaused, setIsPaused] = useState(true);
    const [time, setTime] = useState(25 * 60);
    const [mode, setMode] = useState('focus'); // focus, break
    const [isFullscreen, setIsFullscreen] = useState(false);

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
            setIsFullscreen(true);
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
                setIsFullscreen(false);
            }
        }
    };

    const handleTimerEnd = useCallback(async () => {
        setIsPaused(true);
        if (mode === 'focus') {
            toast.success('Focus protocol complete. Initiating break.');
            try {
                await api.post('/progress/activity', {
                    hours: 0.42, // ~25 mins
                    type: 'focus_session'
                });
            } catch (err) {
                console.error('Failed to log activity:', err);
            }
            setMode('break');
            setTime(5 * 60);
        } else {
            toast.success('Break phase terminated. Ready to focus?');
            setMode('focus');
            setTime(25 * 60);
        }
    }, [mode]);

    useEffect(() => {
        let interval = null;
        if (isActive && !isPaused && time > 0) {
            interval = setInterval(() => {
                setTime((prevTime) => prevTime - 1);
            }, 1000);
        } else if (time === 0) {
            handleTimerEnd();
        }
        return () => clearInterval(interval);
    }, [isActive, isPaused, time, handleTimerEnd]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const startTimer = () => {
        setIsActive(true);
        setIsPaused(false);
    };

    const pauseTimer = () => setIsPaused(true);

    const resetTimer = () => {
        setIsActive(false);
        setIsPaused(true);
        setTime(mode === 'focus' ? 25 * 60 : 5 * 60);
    };

    return (
        <div className={`transition-all duration-700 ${isFullscreen ? 'fixed inset-0 z-[100] bg-black flex items-center justify-center p-10' : 'w-full'}`}>
            <div className={`bg-[#0a0a0a] border border-white/5 rounded-2xl p-16 text-center shadow-2xl relative overflow-hidden max-w-2xl w-full ${isFullscreen ? 'scale-110' : ''}`}>
                <div className="absolute top-0 right-0 w-96 h-96 bg-[#23A859] opacity-[0.03] blur-[150px] pointer-events-none" />

                <header className="flex justify-between items-center mb-16 relative z-10">
                    <div className="flex items-center gap-3">
                        <span className="w-2 h-2 bg-[#23A859] rounded-full animate-ping" />
                        <span className={`text-[9px] font-black uppercase tracking-[0.4em] ${mode === 'focus' ? 'text-[#23A859]' : 'text-blue-400'}`}>
                            {mode === 'focus' ? 'FOCUS PROTOCOL' : 'RECOVERY PHASE'}
                        </span>
                    </div>
                    <button onClick={toggleFullscreen} className="text-gray-800 hover:text-white transition-colors p-2 bg-white/5 rounded-lg border border-white/5">
                        {isFullscreen ? <FaCompress /> : <FaExpand />}
                    </button>
                </header>

                <motion.div
                    key={time}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-7xl md:text-8xl lg:text-9xl font-black mb-16 font-mono tracking-tighter text-white italic leading-none select-none transform -skew-x-2"
                >
                    {formatTime(time)}
                </motion.div>

                <div className="flex justify-center gap-8 relative z-10">
                    {isPaused ? (
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={startTimer}
                            className="w-24 h-24 rounded-xl bg-[#23A859] flex items-center justify-center text-black text-2xl shadow-2xl shadow-[#23A859]/20 transition-all active:scale-95"
                        >
                            <FaPlay className="ml-1" />
                        </motion.button>
                    ) : (
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={pauseTimer}
                            className="w-24 h-24 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white text-2xl hover:bg-white/10 transition-all active:scale-95"
                        >
                            <FaPause />
                        </motion.button>
                    )}

                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={resetTimer}
                        className="w-24 h-24 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-700 text-2xl hover:text-white transition-all active:scale-95"
                    >
                        <FaUndo />
                    </motion.button>
                </div>

                <div className="mt-20 grid grid-cols-2 gap-6 relative z-10">
                    <div className="p-8 bg-black border border-white/5 rounded-xl text-left group hover:border-[#23A859]/20 transition-all">
                        <p className="text-[9px] text-gray-700 uppercase font-black tracking-[0.3em] mb-3">SYSTEM STATUS</p>
                        <p className="text-xl font-black text-white italic uppercase tracking-tighter">{isActive && !isPaused ? 'ACTIVE' : 'STANDBY'}</p>
                    </div>
                    <div className="p-8 bg-black border border-white/5 rounded-xl text-left group hover:border-[#23A859]/20 transition-all">
                        <p className="text-[9px] text-gray-700 uppercase font-black tracking-[0.3em] mb-3">SESSION COUNT</p>
                        <p className="text-xl font-black text-white italic uppercase tracking-tighter">PHASE 01</p>
                    </div>
                </div>
            </div>

            <AnimatePresence>
                {isFullscreen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute bottom-10 text-[9px] font-black tracking-[0.4em] text-gray-800 uppercase"
                    >
                        PRESS ESC TO TERMINATE FULLSCREEN FOCUS
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default FocusMode;
