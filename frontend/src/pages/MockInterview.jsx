import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FaMicrophone, FaClock, FaCheckCircle, FaExclamationTriangle, FaChartLine, FaChevronRight, FaArrowLeft, FaShieldAlt } from 'react-icons/fa';

const MockInterview = () => {
    const [step, setStep] = useState('select'); // select, interview, feedback
    const [domain, setDomain] = useState('');
    const [questions, setQuestions] = useState([]);
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState([]);
    const [currentAnswer, setCurrentAnswer] = useState('');
    const [loading, setLoading] = useState(false);
    const [feedback, setFeedback] = useState(null);
    const [time, setTime] = useState(300); // 5 mins per question

    useEffect(() => {
        let interval;
        if (step === 'interview' && time > 0) {
            interval = setInterval(() => setTime(t => t - 1), 1000);
        } else if (time === 0) {
            handleNext();
        }
        return () => clearInterval(interval);
    }, [step, time]);

    const startInterview = async (selectedDomain) => {
        setDomain(selectedDomain);
        setLoading(true);
        try {
            const res = await api.post('/interview/generate', { domain: selectedDomain });
            setQuestions(res.data.data);
            setStep('interview');
            setTime(300);
        } catch (err) {
            toast.error('Failed to generate neural evaluation protocol.');
        } finally {
            setLoading(false);
        }
    };

    const handleNext = () => {
        const updatedAnswers = [...answers, { question: questions[currentQuestion].question, answer: currentAnswer }];
        setAnswers(updatedAnswers);
        setCurrentAnswer('');

        if (currentQuestion + 1 < questions.length) {
            setCurrentQuestion(prev => prev + 1);
            setTime(300);
        } else {
            evaluateInterview(updatedAnswers);
        }
    };

    const evaluateInterview = async (finalAnswers) => {
        setLoading(true);
        try {
            const res = await api.post('/interview/evaluate', { domain, answers: finalAnswers });
            setFeedback(res.data.data);
            setStep('feedback');
        } catch (err) {
            toast.error('Evaluation audit failed. Synchronization error.');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <div className="flex flex-col justify-center items-center h-full gap-8 py-40 min-h-screen bg-black">
            <div className="relative">
                <div className="w-24 h-24 border-2 border-[#23A859]/10 border-t-[#23A859] rounded-full animate-spin shadow-[0_0_50px_rgba(35,168,89,0.1)]" />
                <FaShieldAlt className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[#23A859] text-2xl animate-pulse" />
            </div>
            <div className="text-center">
                <p className="text-3xl font-black text-white italic tracking-tighter uppercase">{step === 'select' ? 'CALIBRATING EVALUATOR' : 'AUDITING PERFORMANCE'}</p>
                <div className="flex justify-center gap-1 mt-2">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="w-1.5 h-1.5 bg-[#23A859] rounded-full animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
                    ))}
                </div>
            </div>
        </div>
    );

    return (
        <div className="max-w-6xl mx-auto space-y-16 p-6 animate-in fade-in duration-1000 pb-20">
            {step === 'select' && (
                <div className="space-y-20 py-10">
                    <header className="flex flex-col items-center text-center space-y-6">
                        <span className="text-[10px] font-black text-[#23A859] uppercase tracking-[0.4em]">LIVE LOGIC AUDIT</span>
                        <h1 className="text-8xl font-black text-white tracking-tighter italic uppercase leading-none transform -skew-x-2">
                            AI EVALUATION <span className="text-[#23A859]">ROUND</span>
                        </h1>
                        <p className="text-gray-500 font-bold text-xl tracking-tight max-w-2xl">Simulate high-stakes technical rounds with our neural interrogation model.</p>
                    </header>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {['Frontend', 'Backend', 'DSA', 'System Design'].map((d, i) => (
                            <motion.button
                                key={d}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                whileHover={{ y: -5, borderColor: 'rgba(35, 168, 89, 0.4)' }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => startInterview(d)}
                                className="p-10 bg-[#0a0a0a] border border-white/5 rounded-xl text-left group relative overflow-hidden transition-all active:scale-95"
                            >
                                <div className="absolute top-0 right-0 w-32 h-32 bg-[#23A859] opacity-0 blur-[60px] group-hover:opacity-10 transition-all -mr-16 -mt-16" />
                                <div className="w-14 h-14 bg-white/[0.03] border border-white/5 rounded-xl flex items-center justify-center text-2xl mb-10 group-hover:bg-[#23A859]/10 transition-all">🎙️</div>
                                <h3 className="text-2xl font-black text-white mb-2 italic uppercase tracking-tighter group-hover:text-[#23A859] transition-colors">{d} Role</h3>
                                <p className="text-[10px] text-gray-600 font-black uppercase tracking-widest leading-loose">5 PHASES • 25 MINS<br />FULL NEURAL AUDIT</p>
                            </motion.button>
                        ))}
                    </div>
                </div>
            )}

            {step === 'interview' && (
                <div className="max-w-4xl mx-auto space-y-12">
                    <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 pt-10">
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <span className="w-2 h-2 bg-[#23A859] rounded-full animate-ping" />
                                <span className="text-[10px] font-black text-[#23A859] uppercase tracking-[0.4em]">{domain} PROTOCOL</span>
                            </div>
                            <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase whitespace-nowrap">PHASE {currentQuestion + 1} <span className="text-gray-700">/ {questions.length}</span></h2>
                        </div>
                        <div className={`flex items-center gap-4 text-4xl font-black tracking-tighter italic ${time < 60 ? 'text-red-500 animate-pulse' : 'text-white'}`}>
                            <FaClock className="text-lg opacity-40" />
                            {Math.floor(time / 60)}:{(time % 60).toString().padStart(2, '0')}
                        </div>
                    </header>

                    <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${(currentQuestion / questions.length) * 100}%` }}
                            className="h-full bg-[#23A859]"
                        />
                    </div>

                    <div className="bg-[#0a0a0a] border border-white/5 p-12 rounded-xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-96 h-96 bg-[#23A859] opacity-[0.02] blur-[120px] pointer-events-none" />

                        <div className="space-y-12 relative z-10">
                            <h2 className="text-3xl md:text-5xl font-black text-white leading-[1.1] tracking-tighter italic uppercase">
                                {questions[currentQuestion].question}
                            </h2>

                            <textarea
                                value={currentAnswer}
                                onChange={(e) => setCurrentAnswer(e.target.value)}
                                placeholder="INITIALIZE TECHNICAL RESPONSE..."
                                className="w-full p-10 bg-black border border-white/10 rounded-xl text-white text-xl font-bold tracking-tight focus:border-[#23A859]/50 transition-all outline-none min-h-[300px] resize-none uppercase italic placeholder:text-gray-900"
                            />

                            <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                                <button className="flex items-center gap-3 px-8 py-4 rounded-lg bg-white/5 border border-white/10 text-[10px] font-black text-gray-600 hover:text-white hover:border-white/20 transition-all uppercase tracking-[0.3em] active:scale-95">
                                    <FaMicrophone className="text-[#23A859]" /> SPEECH-TO-TEXT // BETA
                                </button>
                                <button
                                    onClick={handleNext}
                                    className="px-12 py-5 bg-[#23A859] text-black font-black text-[10px] uppercase tracking-[0.3em] rounded-lg shadow-2xl shadow-[#23A859]/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-3"
                                >
                                    {currentQuestion + 1 === questions.length ? 'COMPLETE AUDIT' : 'TRANSMIT RESPONSE'} <FaChevronRight />
                                </button>
                            </div>
                        </div>
                    </div>

                    <button onClick={() => setStep('select')} className="flex items-center gap-3 text-[10px] font-black text-gray-700 hover:text-white transition-colors uppercase tracking-[0.4em] active:scale-95 pt-4">
                        <FaArrowLeft /> TERMINATE PROTOCOL
                    </button>
                </div>
            )}

            {step === 'feedback' && feedback && (
                <div className="space-y-16 animate-in slide-in-from-bottom-10 duration-1000">
                    <header className="flex flex-col items-center text-center space-y-6 pt-10">
                        <span className="text-[10px] font-black text-[#23A859] uppercase tracking-[0.4em]">AUDIT SUMMARY</span>
                        <h1 className="text-8xl font-black text-white tracking-tighter italic uppercase leading-none transform -skew-x-2">
                            PERFORMANCE <span className="text-[#23A859]">DIAGNOSTIC</span>
                        </h1>
                        <p className="text-gray-500 font-bold text-xl tracking-tight max-w-2xl italic">Comprehensive logic evaluation based on your {domain} round.</p>
                    </header>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-5xl mx-auto">
                        <div className="lg:col-span-4 bg-[#0a0a0a] border border-white/5 p-12 rounded-xl flex flex-col items-center justify-center space-y-4 relative overflow-hidden group">
                            <div className="absolute inset-0 bg-gradient-to-t from-[#23A859]/5 to-transparent opacity-50" />
                            <div className="text-[9rem] font-black text-white leading-none tracking-tighter italic group-hover:text-[#23A859] transition-all duration-700">{feedback.score}<span className="text-4xl ml-2 text-gray-700">%</span></div>
                            <p className="text-[10px] font-black text-gray-600 uppercase tracking-[0.4em] relative z-10">AGGREGATE RATING</p>
                        </div>

                        <div className="lg:col-span-8 bg-[#0a0a0a] border border-white/5 p-12 rounded-xl space-y-8 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-64 h-full bg-gradient-to-l from-[#23A859]/5 to-transparent pointer-events-none" />
                            <h3 className="text-[10px] font-black text-[#23A859] uppercase tracking-[0.4em] flex items-center gap-3">
                                <FaCheckCircle /> EVALUATOR REMARKS
                            </h3>
                            <p className="text-gray-400 text-2xl leading-relaxed font-bold tracking-tight italic">
                                "{feedback.feedback}"
                            </p>
                            <div className="pt-8 border-t border-white/5 italic text-gray-700 text-[10px] font-black uppercase tracking-widest">
                                Timestamp: {new Date().toLocaleTimeString()} // Neural Engine Finalized
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-5xl mx-auto">
                        <div className="lg:col-span-7 bg-[#0a0a0a] border border-white/5 p-12 rounded-xl space-y-10 group">
                            <h3 className="text-[10px] font-black text-yellow-500 uppercase tracking-[0.4em] flex items-center gap-3">
                                <FaExclamationTriangle /> CRITICAL ANOMALIES
                            </h3>
                            <ul className="space-y-6">
                                {feedback.improvementAreas.map((area, i) => (
                                    <li key={i} className="flex items-center gap-6 group/item">
                                        <div className="w-10 h-10 border border-white/5 bg-white/[0.02] flex items-center justify-center text-[10px] font-black text-gray-700 group-hover/item:border-yellow-500/40 group-hover/item:text-yellow-500 transition-all italic">
                                            0{i + 1}
                                        </div>
                                        <p className="text-gray-400 font-bold text-lg group-hover/item:text-white transition-colors">{area}</p>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="lg:col-span-5 bg-gradient-to-br from-[#23A859]/10 to-transparent border border-[#23A859]/20 p-12 rounded-xl space-y-10">
                            <h3 className="text-[10px] font-black text-[#23A859] uppercase tracking-[0.4em] flex items-center gap-3">
                                <FaChartLine /> STRATEGIC EVOLUTION
                            </h3>
                            <div className="space-y-8">
                                <p className="text-gray-300 text-lg leading-relaxed font-bold italic">
                                    "Your neural patterns suggest high proficiency in core logic, but secondary synchronization with system headers is required."
                                </p>
                                <button
                                    onClick={() => setStep('select')}
                                    className="w-full py-5 bg-[#23A859] text-black font-black text-[10px] uppercase tracking-[0.3em] rounded-lg shadow-2xl shadow-[#23A859]/20 hover:scale-[1.02] transition-all active:scale-95"
                                >
                                    INITIALIZE NEW AUDIT
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MockInterview;
