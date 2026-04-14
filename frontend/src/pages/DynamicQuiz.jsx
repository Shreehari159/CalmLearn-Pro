/**
 * DynamicQuiz.jsx
 * A quiz page that fetches fresh questions from The Trivia API on every load.
 * Options are shuffled so the correct answer is never in a fixed position.
 * Matches the visual style of the existing Quiz.jsx.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Confetti from 'react-confetti';
import { useWindowSize } from 'react-use';
import toast from 'react-hot-toast';
import api from '../services/api';
import { FaChevronRight, FaArrowLeft, FaAward, FaDice, FaRedo } from 'react-icons/fa';

const DIFFICULTY_OPTIONS = ['', 'easy', 'medium', 'hard'];
const DIFFICULTY_LABELS = { '': 'Any', easy: 'Easy', medium: 'Medium', hard: 'Hard' };

const DynamicQuiz = () => {
    const navigate = useNavigate();
    const { width, height } = useWindowSize();

    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [userAnswers, setUserAnswers] = useState([]);
    const [isFinished, setIsFinished] = useState(false);
    const [score, setScore] = useState(0);
    const [showConfetti, setShowConfetti] = useState(false);
    const [difficulty, setDifficulty] = useState('');
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [showCorrect, setShowCorrect] = useState(false);

    useEffect(() => {
        fetchQuestions();
    }, []);

    const fetchQuestions = async (diff = difficulty) => {
        setLoading(true);
        setCurrentQuestion(0);
        setUserAnswers([]);
        setIsFinished(false);
        setScore(0);
        setSelectedAnswer(null);
        setShowCorrect(false);

        try {
            const params = new URLSearchParams({ limit: 5 });
            if (diff) params.append('difficulty', diff);

            const { data } = await api.get(`/dynamic-quiz?${params.toString()}`);
            if (data.success && data.data.length > 0) {
                setQuestions(data.data);
            } else {
                toast.error('Could not load questions. Please try again.');
            }
        } catch (err) {
            console.error('Dynamic quiz fetch error:', err);
            toast.error('Failed to load quiz questions.');
        } finally {
            setLoading(false);
        }
    };

    const handleAnswer = (optionIndex) => {
        if (selectedAnswer !== null) return; // prevent double-click

        const q = questions[currentQuestion];
        const isCorrect = optionIndex === q.correctAnswer;

        setSelectedAnswer(optionIndex);
        setShowCorrect(true);

        const newAnswers = [...userAnswers, optionIndex];
        setUserAnswers(newAnswers);

        // Advance to next question after a short delay to show feedback
        setTimeout(() => {
            if (isCorrect) setScore(prev => prev + 1);
            setSelectedAnswer(null);
            setShowCorrect(false);

            if (currentQuestion + 1 < questions.length) {
                setCurrentQuestion(prev => prev + 1);
            } else {
                // Calculate final score from all answers
                const finalScore = newAnswers.filter((ans, idx) => ans === questions[idx].correctAnswer).length;
                setScore(finalScore);
                setIsFinished(true);
                if ((finalScore / questions.length) >= 0.8) {
                    setShowConfetti(true);
                    toast.success('Exceptional Performance! Level Up.');
                    setTimeout(() => setShowConfetti(false), 5000);
                }
            }
        }, 900);
    };

    const handleDifficultyChange = (diff) => {
        setDifficulty(diff);
        fetchQuestions(diff);
    };

    const getOptionStyle = (idx) => {
        if (!showCorrect) return '';
        const q = questions[currentQuestion];
        if (idx === q.correctAnswer) return 'border-[#23A859] bg-[#23A859]/10 text-white';
        if (idx === selectedAnswer && idx !== q.correctAnswer) return 'border-red-500 bg-red-500/10 text-white';
        return 'opacity-40';
    };

    // ── Loading State ────────────────────────────────────────────────────────
    if (loading) return (
        <div className="flex flex-col justify-center items-center h-full gap-8 py-40 min-h-screen bg-black">
            <div className="w-20 h-20 border-2 border-[#23A859]/10 border-t-[#23A859] rounded-full animate-spin shadow-[0_0_50px_rgba(35,168,89,0.1)]" />
            <div className="text-center">
                <p className="text-3xl font-black text-white italic tracking-tighter uppercase">LOADING CHALLENGES</p>
                <div className="flex justify-center gap-1 mt-2">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="w-1.5 h-1.5 bg-[#23A859] rounded-full animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
                    ))}
                </div>
            </div>
        </div>
    );

    if (questions.length === 0) return null;

    const progressPercentage = (currentQuestion / questions.length) * 100;
    const percentage = Math.round((score / questions.length) * 100);

    // ── Results Screen ───────────────────────────────────────────────────────
    if (isFinished) return (
        <div className="max-w-5xl mx-auto px-6 pb-20 pt-10">
            {showConfetti && <Confetti width={width} height={height} colors={['#23A859', '#1a1a1a', '#ffffff']} />}
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center space-y-12 py-10"
            >
                <header className="space-y-6">
                    <span className="text-[10px] font-black text-[#23A859] uppercase tracking-[0.4em]">ASSESSMENT COMPLETE</span>
                    <h1 className="text-7xl font-black text-white tracking-tighter italic uppercase transform -skew-x-2">
                        RANDOM <span className="text-[#23A859]">CHALLENGE</span>
                    </h1>
                </header>

                <div className="bg-[#0a0a0a] border border-white/5 p-16 rounded-2xl relative overflow-hidden max-w-3xl mx-auto">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-1 bg-gradient-to-r from-transparent via-[#23A859] to-transparent" />
                    <div className="relative z-10 space-y-12">
                        <div className="inline-block relative">
                            <div className="text-[12rem] font-black text-white leading-none tracking-tighter italic select-none">
                                {percentage}<span className="text-[#23A859] text-5xl ml-2">%</span>
                            </div>
                            <div className="absolute inset-0 bg-[#23A859]/10 blur-[100px] rounded-full -z-10" />
                        </div>

                        <div className="grid grid-cols-2 gap-8 max-w-sm mx-auto">
                            <div className="p-8 bg-white/[0.02] border border-white/5 rounded-xl">
                                <p className="text-[10px] text-gray-600 font-extrabold uppercase tracking-widest mb-2">VALIDATED</p>
                                <p className="text-4xl font-black text-white italic">{score}</p>
                            </div>
                            <div className="p-8 bg-white/[0.02] border border-white/5 rounded-xl">
                                <p className="text-[10px] text-gray-600 font-extrabold uppercase tracking-widest mb-2">TOTAL</p>
                                <p className="text-4xl font-black text-white italic">{questions.length}</p>
                            </div>
                        </div>

                        {/* Show correct answers */}
                        <div className="text-left space-y-3 pt-4 border-t border-white/5">
                            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-4">ANSWER REVIEW</p>
                            {questions.map((q, idx) => {
                                const userAns = userAnswers[idx];
                                const correct = userAns === q.correctAnswer;
                                return (
                                    <div key={idx} className={`p-4 rounded-xl border text-sm ${correct ? 'border-[#23A859]/30 bg-[#23A859]/5' : 'border-red-500/30 bg-red-500/5'}`}>
                                        <p className="text-white font-bold mb-1 text-xs">{q.question}</p>
                                        <p className="text-gray-400 text-xs">✓ <span className="text-[#23A859]">{q.correctAnswerText}</span></p>
                                        {!correct && <p className="text-gray-400 text-xs">✗ Your answer: <span className="text-red-400">{q.options[userAns] ?? 'No answer'}</span></p>}
                                    </div>
                                );
                            })}
                        </div>

                        <div className="flex flex-col sm:flex-row justify-center gap-6 pt-10 border-t border-white/5">
                            <button
                                onClick={() => navigate('/quiz')}
                                className="px-12 py-5 bg-white/5 border border-white/10 text-white rounded-lg hover:bg-white hover:text-black transition-all font-black text-[10px] uppercase tracking-[0.3em] active:scale-95"
                            >
                                RETURN TO LAB
                            </button>
                            <button
                                onClick={() => fetchQuestions()}
                                className="px-12 py-5 bg-[#23A859] text-black rounded-lg hover:scale-105 shadow-[0_10px_30px_rgba(35,168,89,0.3)] transition-all font-black text-[10px] uppercase tracking-[0.3em] active:scale-95 flex items-center gap-3 justify-center"
                            >
                                <FaRedo /> PLAY AGAIN
                            </button>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );

    // ── Quiz Screen ──────────────────────────────────────────────────────────
    return (
        <div className="max-w-5xl mx-auto px-6 pb-20 pt-10 animate-in fade-in duration-700">
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentQuestion}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -30 }}
                    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-12"
                >
                    <header className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                        <div className="space-y-3">
                            <div className="flex items-center gap-3">
                                <FaDice className="text-[#23A859] text-lg" />
                                <span className="text-[10px] font-black text-[#23A859] uppercase tracking-[0.4em]">RANDOM CHALLENGE</span>
                            </div>
                            <h1 className="text-4xl font-black text-white tracking-tighter italic uppercase">
                                {questions[currentQuestion]?.category || 'General Knowledge'}
                            </h1>
                        </div>
                        <div className="flex items-center gap-6">
                            {/* Difficulty selector */}
                            <div className="flex gap-2">
                                {DIFFICULTY_OPTIONS.map(d => (
                                    <button
                                        key={d}
                                        onClick={() => handleDifficultyChange(d)}
                                        className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border transition-all ${difficulty === d
                                            ? 'bg-[#23A859] text-black border-[#23A859]'
                                            : 'bg-white/5 text-gray-500 border-white/10 hover:border-white/20'
                                            }`}
                                    >
                                        {DIFFICULTY_LABELS[d]}
                                    </button>
                                ))}
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] text-gray-600 font-extrabold uppercase tracking-widest whitespace-nowrap">PHASE</p>
                                <p className="text-3xl font-black text-white italic">{currentQuestion + 1}<span className="text-gray-700 text-xl font-bold ml-1">/ {questions.length}</span></p>
                            </div>
                        </div>
                    </header>

                    {/* Progress Bar */}
                    <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden mb-16">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progressPercentage}%` }}
                            className="h-full bg-[#23A859] shadow-[0_0_15px_rgba(35,168,89,0.5)]"
                        />
                    </div>

                    {/* Question Card */}
                    <div className="bg-[#0a0a0a] border border-white/5 p-12 rounded-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-[#23A859] opacity-[0.02] blur-[100px] pointer-events-none" />

                        {/* Difficulty badge */}
                        <div className="mb-6">
                            <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border
                                ${questions[currentQuestion]?.difficulty === 'easy' ? 'text-[#23A859] border-[#23A859]/30 bg-[#23A859]/10' :
                                    questions[currentQuestion]?.difficulty === 'hard' ? 'text-red-400 border-red-400/30 bg-red-400/10' :
                                        'text-yellow-400 border-yellow-400/30 bg-yellow-400/10'}`}>
                                {questions[currentQuestion]?.difficulty || 'MEDIUM'}
                            </span>
                        </div>

                        <h2 className="text-3xl md:text-4xl font-black text-white leading-tight tracking-tighter italic mb-16 max-w-4xl">
                            {questions[currentQuestion]?.question}
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {questions[currentQuestion]?.options.map((option, i) => (
                                <motion.button
                                    key={i}
                                    whileTap={{ scale: selectedAnswer === null ? 0.98 : 1 }}
                                    onClick={() => handleAnswer(i)}
                                    disabled={selectedAnswer !== null}
                                    className={`w-full p-8 text-left transition-all border rounded-xl bg-black group flex items-start gap-6 relative overflow-hidden ${showCorrect
                                            ? getOptionStyle(i)
                                            : 'border-white/5 hover:border-[#23A859]/40 hover:bg-[#23A859]/5 active:scale-95'
                                        }`}
                                >
                                    <span className={`shrink-0 w-10 h-10 rounded-lg flex items-center justify-center text-[10px] font-black transition-all ${showCorrect && i === questions[currentQuestion].correctAnswer
                                            ? 'bg-[#23A859] text-black'
                                            : showCorrect && i === selectedAnswer && i !== questions[currentQuestion].correctAnswer
                                                ? 'bg-red-500 text-white'
                                                : 'bg-white/5 group-hover:bg-[#23A859] group-hover:text-black'
                                        }`}>
                                        {String.fromCharCode(65 + i)}
                                    </span>
                                    <span className="text-lg font-bold text-gray-400 group-hover:text-white transition-colors">{option}</span>
                                </motion.button>
                            ))}
                        </div>
                    </div>

                    <button onClick={() => navigate('/quiz')} className="flex items-center gap-3 text-[10px] font-black text-gray-600 hover:text-white transition-colors uppercase tracking-[0.3em] active:scale-95">
                        <FaArrowLeft /> ABORT MISSION
                    </button>
                </motion.div>
            </AnimatePresence>
        </div>
    );
};

export default DynamicQuiz;
