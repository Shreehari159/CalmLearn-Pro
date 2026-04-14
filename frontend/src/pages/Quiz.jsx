import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Confetti from 'react-confetti';
import { useWindowSize } from 'react-use';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import { FaChevronRight, FaArrowLeft, FaAward, FaGhost, FaBrain } from 'react-icons/fa';

const Quiz = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { width, height } = useWindowSize();
    const [showConfetti, setShowConfetti] = useState(false);
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [score, setScore] = useState(0);
    const [isFinished, setIsFinished] = useState(false);
    const [loading, setLoading] = useState(true);
    const [quizData, setQuizData] = useState(null);
    const [userAnswers, setUserAnswers] = useState([]);

    useEffect(() => {
        if (id) {
            fetchQuiz(id);
        }
    }, [id]);

    const fetchQuiz = async (quizId) => {
        setLoading(true);
        try {
            const { data } = await api.get(`/quiz/${quizId}`);
            if (data.success) {
                setQuizData(data.data);
            }
        } catch (err) {
            toast.error("Failed to load quiz.");
            navigate('/quiz');
        } finally {
            setLoading(false);
        }
    };

    const handleAnswer = (optionIndex) => {
        const newAnswers = [...userAnswers];
        newAnswers[currentQuestion] = optionIndex;
        setUserAnswers(newAnswers);

        if (currentQuestion + 1 < quizData.questions.length) {
            setCurrentQuestion(currentQuestion + 1);
        } else {
            submitQuiz(newAnswers);
        }
    };

    const submitQuiz = async (finalAnswers) => {
        setLoading(true);
        try {
            const { data } = await api.post(`/quiz/${id}/submit`, { answers: finalAnswers });
            if (data.success) {
                setScore(data.score);
                setIsFinished(true);
                if (data.percentage >= 80) {
                    setShowConfetti(true);
                    toast.success("Exceptional Performance! Level Up.");
                    setTimeout(() => setShowConfetti(false), 5000);
                }
            }
        } catch (err) {
            toast.error("Submission error. Connection instability detected.");
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <div className="flex flex-col justify-center items-center h-full gap-8 py-40 min-h-screen bg-black">
            <div className="w-20 h-20 border-2 border-[#23A859]/10 border-t-[#23A859] rounded-full animate-spin shadow-[0_0_50px_rgba(35,168,89,0.1)]" />
            <div className="text-center">
                <p className="text-3xl font-black text-white italic tracking-tighter uppercase">SYNCHRONIZING MODULE</p>
                <div className="flex justify-center gap-1 mt-2">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="w-1.5 h-1.5 bg-[#23A859] rounded-full animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
                    ))}
                </div>
            </div>
        </div>
    );

    if (!quizData) return null;

    const progressPercentage = ((currentQuestion) / quizData.questions.length) * 100;

    return (
        <div className="max-w-5xl mx-auto px-6 pb-20 pt-10 animate-in fade-in duration-700">
            {showConfetti && <Confetti width={width} height={height} colors={['#23A859', '#1a1a1a', '#ffffff']} />}

            <AnimatePresence mode="wait">
                {!isFinished ? (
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
                                    <span className="w-2 h-2 bg-[#23A859] rounded-full animate-pulse" />
                                    <span className="text-[10px] font-black text-[#23A859] uppercase tracking-[0.4em]">ACTIVE ASSESSMENT</span>
                                </div>
                                <h1 className="text-4xl font-black text-white tracking-tighter italic uppercase">{quizData.title}</h1>
                            </div>
                            <div className="flex items-center gap-10">
                                <div className="text-right">
                                    <p className="text-[10px] text-gray-600 font-extrabold uppercase tracking-widest whitespace-nowrap">PHASE</p>
                                    <p className="text-3xl font-black text-white italic">{currentQuestion + 1}<span className="text-gray-700 text-xl font-bold ml-1">/ {quizData.questions.length}</span></p>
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

                        <div className="bg-[#0a0a0a] border border-white/5 p-12 rounded-2xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-[#23A859] opacity-[0.02] blur-[100px] pointer-events-none" />
                            <h2 className="text-3xl md:text-4xl font-black text-white leading-tight tracking-tighter italic mb-16 max-w-4xl">
                                {quizData.questions[currentQuestion].questionText}
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {quizData.questions[currentQuestion].options.map((option, i) => (
                                    <motion.button
                                        key={i}
                                        whileHover={{ backgroundColor: "rgba(35, 168, 89, 0.05)", borderColor: "rgba(35, 168, 89, 0.4)" }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => handleAnswer(i)}
                                        className="w-full p-8 text-left transition-all border border-white/5 rounded-xl bg-black group flex items-start gap-6 relative overflow-hidden active:scale-95"
                                    >
                                        <span className="shrink-0 w-10 h-10 rounded-lg bg-white/5 group-hover:bg-[#23A859] flex items-center justify-center text-[10px] font-black group-hover:text-black transition-all">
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
                ) : (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center space-y-12 py-10"
                    >
                        <header className="space-y-6">
                            <span className="text-[10px] font-black text-[#23A859] uppercase tracking-[0.4em]">ASSESSMENT COMPLETE</span>
                            <h1 className="text-7xl font-black text-white tracking-tighter italic uppercase transform -skew-x-2">COGNITIVE <span className="text-[#23A859]">AUDIT</span></h1>
                        </header>

                        <div className="bg-[#0a0a0a] border border-white/5 p-16 rounded-2xl relative overflow-hidden max-w-3xl mx-auto">
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-1 bg-gradient-to-r from-transparent via-[#23A859] to-transparent" />

                            <div className="relative z-10 space-y-12">
                                <div className="inline-block relative">
                                    <div className="text-[12rem] font-black text-white leading-none tracking-tighter italic select-none">
                                        {Math.round((score / quizData.questions.length) * 100)}<span className="text-[#23A859] text-5xl ml-2">%</span>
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
                                        <p className="text-4xl font-black text-white italic">{quizData.questions.length}</p>
                                    </div>
                                </div>

                                <div className="flex flex-col sm:flex-row justify-center gap-6 pt-10 border-t border-white/5">
                                    <button
                                        onClick={() => navigate('/quiz')}
                                        className="px-12 py-5 bg-white/5 border border-white/10 text-white rounded-lg hover:bg-white hover:text-black transition-all font-black text-[10px] uppercase tracking-[0.3em] active:scale-95"
                                    >
                                        RETURN TO LAB
                                    </button>
                                    <button
                                        onClick={() => {
                                            setIsFinished(false);
                                            setCurrentQuestion(0);
                                            setScore(0);
                                            setUserAnswers([]);
                                        }}
                                        className="px-12 py-5 bg-[#23A859] text-black rounded-lg hover:scale-105 shadow-[0_10px_30px_rgba(35,168,89,0.3)] transition-all font-black text-[10px] uppercase tracking-[0.3em] active:scale-95"
                                    >
                                        RE-SYNCHRONIZE
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Quiz;
