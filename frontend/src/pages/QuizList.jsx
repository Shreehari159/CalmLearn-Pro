import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../services/api';
import { FaCode, FaServer, FaReact, FaHtml5, FaJs, FaLaptopCode, FaChevronRight } from 'react-icons/fa';

const QuizList = () => {
    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchQuizzes();
    }, []);

    const fetchQuizzes = async () => {
        try {
            const res = await api.get('/quiz');
            if (res.data.success) {
                setQuizzes(res.data.data);
            }
        } catch (err) {
            console.error('Failed to fetch quizzes', err);
        } finally {
            setLoading(false);
        }
    };

    const getIcon = (topic) => {
        const iconStyle = "text-2xl transition-all duration-500 group-hover:scale-110";
        switch (topic) {
            case 'JavaScript': return <FaJs className={`${iconStyle} text-yellow-500`} />;
            case 'React': return <FaReact className={`${iconStyle} text-cyan-500`} />;
            case 'Node.js': return <FaServer className={`${iconStyle} text-green-600`} />;
            case 'HTML/CSS': return <FaHtml5 className={`${iconStyle} text-orange-600`} />;
            case 'System Design': return <FaLaptopCode className={`${iconStyle} text-purple-500`} />;
            default: return <FaCode className={`${iconStyle} text-gray-400`} />;
        }
    };

    const getDifficultyColor = (diff) => {
        switch (diff) {
            case 'beginner': return 'text-[#23A859] border-[#23A859]/20 bg-[#23A859]/5';
            case 'intermediate': return 'text-yellow-500 border-yellow-500/20 bg-yellow-500/5';
            case 'advanced': return 'text-red-500 border-red-500/20 bg-red-500/5';
            default: return 'text-gray-500 border-gray-500/20 bg-gray-500/5';
        }
    };

    if (loading) return (
        <div className="flex flex-col justify-center items-center h-full gap-8 py-40 min-h-screen bg-black">
            <div className="w-20 h-20 border-2 border-[#23A859]/10 border-t-[#23A859] rounded-full animate-spin shadow-[0_0_50px_rgba(35,168,89,0.1)]" />
            <div className="text-center">
                <p className="text-3xl font-black text-white italic tracking-tighter uppercase">ACCESSING SKILL LAB</p>
                <div className="flex justify-center gap-1 mt-2">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="w-1.5 h-1.5 bg-[#23A859] rounded-full animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
                    ))}
                </div>
            </div>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto space-y-16 p-6 animate-in fade-in duration-1000 pb-20">
            <header className="flex flex-col items-center text-center space-y-6 pt-10">
                <span className="text-[10px] font-black text-[#23A859] uppercase tracking-[0.4em]">NEURAL TRAINING GROUNDS</span>
                <h1 className="text-8xl font-black text-white tracking-tighter italic uppercase leading-none transform -skew-x-2">
                    SKILL <span className="text-[#23A859]">CHALLENGES</span>
                </h1>
                <p className="text-gray-500 font-bold text-xl tracking-tight max-w-2xl">High-frequency cognitive assessments to master your professional stack.</p>
            </header>

            {/* 🎲 Dynamic Quiz Banner — Random Challenge card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                onClick={() => navigate('/quiz/dynamic')}
                className="group bg-[#0a0a0a] border border-[#23A859]/20 p-8 rounded-xl flex flex-col md:flex-row items-center justify-between gap-6 cursor-pointer hover:border-[#23A859]/60 transition-all relative overflow-hidden active:scale-[0.99]"
            >
                <div className="absolute inset-0 bg-gradient-to-r from-[#23A859]/5 to-transparent opacity-0 group-hover:opacity-100 transition-all" />
                <div className="relative z-10 flex items-center gap-6">
                    <div className="w-16 h-16 bg-[#23A859]/10 border border-[#23A859]/30 rounded-xl flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                        🎲
                    </div>
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <span className="text-[10px] font-black text-[#23A859] uppercase tracking-[0.4em]">NEW — TRIVIA POWERED</span>
                        </div>
                        <h2 className="text-3xl font-black text-white italic uppercase tracking-tighter group-hover:text-[#23A859] transition-colors">
                            Random Challenge
                        </h2>
                        <p className="text-gray-500 font-bold mt-1">Fresh questions every time from The Trivia API. Select difficulty and go!</p>
                    </div>
                </div>
                <button className="shrink-0 px-8 py-4 bg-[#23A859] text-black rounded-xl font-black text-[10px] uppercase tracking-[0.3em] group-hover:scale-105 transition-all shadow-[0_10px_30px_rgba(35,168,89,0.3)] flex items-center gap-3 relative z-10">
                    PLAY NOW <FaChevronRight />
                </button>
            </motion.div>

            {/* Existing DB quizzes grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {quizzes.map((quiz, index) => (
                    <motion.div
                        key={quiz._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="group bg-[#0a0a0a] border border-white/5 p-8 rounded-xl flex flex-col justify-between hover:border-[#23A859]/30 transition-all cursor-pointer relative overflow-hidden active:scale-[0.98]"
                        onClick={() => navigate(`/quiz/${quiz._id}`)}
                    >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-[#23A859] opacity-0 blur-[60px] group-hover:opacity-10 transition-all -mr-16 -mt-16" />

                        <div>
                            <div className="flex justify-between items-start mb-10">
                                <div className="w-14 h-14 bg-white/[0.03] border border-white/5 rounded-xl flex items-center justify-center group-hover:bg-[#23A859]/10 group-hover:border-[#23A859]/20 transition-all">
                                    {getIcon(quiz.topic)}
                                </div>
                                <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${getDifficultyColor(quiz.difficulty)}`}>
                                    {quiz.difficulty}
                                </span>
                            </div>

                            <h3 className="text-2xl font-black text-white mb-2 leading-tight tracking-tighter italic uppercase group-hover:text-[#23A859] transition-colors">{quiz.title}</h3>
                            <div className="flex items-center gap-4 mb-10 text-[10px] font-black text-gray-600 uppercase tracking-widest">
                                <span className="text-white">{quiz.topic}</span>
                                <span className="w-1 h-1 bg-gray-700 rounded-full" />
                                <span>{quiz.questions.length} Modules</span>
                            </div>
                        </div>

                        <button className="w-full py-4 bg-white/5 border border-white/10 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-lg group-hover:bg-[#23A859] group-hover:text-black group-hover:border-[#23A859] transition-all flex items-center justify-center gap-3">
                            INITIALIZE ASSESSMENT <FaChevronRight />
                        </button>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default QuizList;
