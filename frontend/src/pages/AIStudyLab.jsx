/**
 * AIStudyLab.jsx — Full Penseum-Style AI Learning Page
 * Route: /ai-study-lab
 *
 * Features:
 * - Multi-format file upload (PDF, DOCX, TXT, MD, PPTX)
 * - AI-generated Study Guide, Flashcards, Practice Questions, Key Concepts
 * - Interactive FlashcardViewer with 3D flip
 * - Embedded AI Tutor with conversation memory
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FaUpload, FaMagic, FaBookOpen, FaLayerGroup,
    FaCheckCircle, FaRobot, FaFileAlt, FaTimes,
    FaBrain, FaLightbulb, FaPaperPlane
} from 'react-icons/fa';
import api from '../services/api';
import toast from 'react-hot-toast';
import FlashcardViewer from '../components/FlashcardViewer';

const TABS = [
    { id: 'upload', label: 'UPLOAD', icon: <FaUpload /> },
    { id: 'guide', label: 'GUIDE', icon: <FaBookOpen /> },
    { id: 'flashcards', label: 'DRILLS', icon: <FaLayerGroup /> },
    { id: 'quiz', label: 'QUIZ', icon: <FaCheckCircle /> },
    { id: 'concepts', label: 'CONCEPTS', icon: <FaBrain /> },
    { id: 'tutor', label: 'AI TUTOR', icon: <FaRobot /> },
];

const AIStudyLab = () => {
    const [activeTab, setActiveTab] = useState('upload');
    const [content, setContent] = useState('');
    const [title, setTitle] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);

    // Quiz state
    const [quizIdx, setQuizIdx] = useState(0);
    const [quizScore, setQuizScore] = useState(0);
    const [quizDone, setQuizDone] = useState(false);
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [showExplanation, setShowExplanation] = useState(false);

    // Tutor state
    const [tutorMessages, setTutorMessages] = useState([]);
    const [tutorInput, setTutorInput] = useState('');
    const [tutorTyping, setTutorTyping] = useState(false);
    const tutorEndRef = useRef(null);

    useEffect(() => {
        tutorEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [tutorMessages, activeTab]);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setSelectedFile(file);
        setTitle(file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' '));
        toast.success(`${file.name} ready for synthesis.`);
    };

    const handleGenerate = async () => {
        if (!selectedFile && content.length < 50) {
            toast.error('Add a file or paste at least 50 characters of content.');
            return;
        }
        setLoading(true);

        try {
            const formData = new FormData();
            if (selectedFile) formData.append('file', selectedFile);
            else formData.append('content', content);
            formData.append('title', title || 'Study Material');

            const { data } = await api.post('/study/generate', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (data.success) {
                // studyEngineService returns { studyGuide, flashcards, practiceQuestions, keyConcepts }
                const mappedData = {
                    ...data.data,
                    questions: data.data.practiceQuestions // Align with quiz tab expectations
                };
                setResult(mappedData);
                setActiveTab('guide');
                setQuizIdx(0); setQuizScore(0); setQuizDone(false); setSelectedAnswer(null);
                toast.success('🧠 AI synthesis complete!');
            }
        } catch (err) {
            toast.error(err.response?.data?.error || 'Synthesis failed. Try smaller content.');
        } finally {
            setLoading(false);
        }
    };

    const handleAnswerSelect = (i) => {
        if (selectedAnswer !== null) return;
        setSelectedAnswer(i);
        setShowExplanation(true);
        const correct = result.questions[quizIdx].correctAnswer;
        if (i === correct) setQuizScore(s => s + 1);
    };

    const nextQuestion = () => {
        setSelectedAnswer(null);
        setShowExplanation(false);
        if (quizIdx + 1 >= (result.questions || []).length) setQuizDone(true);
        else setQuizIdx(i => i + 1);
    };

    const handleTutorSend = async (e) => {
        e.preventDefault();
        if (!tutorInput.trim() || tutorTyping) return;

        const userMsg = { role: 'user', text: tutorInput, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
        const updated = [...tutorMessages, userMsg];
        setTutorMessages(updated);
        setTutorInput('');
        setTutorTyping(true);

        try {
            const { data } = await api.post('/study/tutor', {
                message: userMsg.text,
                history: updated.slice(-10),
                context: result?.studyGuide || content
            });
            setTutorMessages(prev => [...prev, {
                role: 'bot', text: data.reply,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }]);
        } catch {
            toast.error('Tutor unavailable. Please try again.');
        } finally {
            setTutorTyping(false);
        }
    };


    const unlockedTabs = result ? TABS : [TABS[0]];

    return (
        <div className="max-w-6xl mx-auto p-6 pb-24">
            {/* Header */}
            <header className="pt-10 mb-12 space-y-4">
                <span className="text-[10px] font-black text-[#23A859] uppercase tracking-[0.5em]">PENSEUM-STYLE LEARNING ENGINE</span>
                <h1 className="text-7xl font-black text-white tracking-tighter italic uppercase leading-none -skew-x-1">
                    AI STUDY <span className="text-[#23A859]">LAB</span>
                </h1>
                <p className="text-gray-500 font-bold max-w-xl">Upload any document and let the AI generate a personalized study guide, flashcards, practice quiz, and an AI tutor — instantly.</p>
            </header>

            {/* Tab Navigation */}
            <div className="flex bg-[#0a0a0a] border border-white/5 p-1.5 rounded-2xl mb-12 gap-1 overflow-x-auto no-scrollbar shadow-2xl">
                {TABS.map(tab => {
                    const locked = !result && tab.id !== 'upload';
                    return (
                        <button
                            key={tab.id}
                            onClick={() => !locked && setActiveTab(tab.id)}
                            disabled={locked}
                            className={`flex items-center gap-2 px-6 py-3 rounded-xl text-[10px] font-black tracking-widest transition-all whitespace-nowrap ${
                                activeTab === tab.id
                                    ? 'bg-[#23A859] text-black shadow-lg'
                                    : locked
                                    ? 'text-gray-800 cursor-not-allowed'
                                    : 'text-gray-500 hover:text-white hover:bg-white/5'
                            }`}
                        >
                            <span>{tab.icon}</span> {tab.label}
                        </button>
                    );
                })}
                {result && (
                    <div className="ml-auto flex items-center gap-3 px-4 shrink-0 border-l border-white/5">
                        <FaBrain className="text-[#23A859] text-sm" />
                        <span className="text-[9px] font-black text-gray-600 uppercase tracking-wider truncate max-w-32">{title}</span>
                    </div>
                )}
            </div>

            {/* Panel Content */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.25 }}
                >
                    {/* UPLOAD */}
                    {activeTab === 'upload' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            <div className="space-y-6">
                                <input
                                    type="text"
                                    placeholder="Document title or subject..."
                                    className="w-full p-5 bg-black border border-white/5 rounded-xl text-white font-bold focus:border-[#23A859]/50 outline-none transition-all placeholder:text-gray-800"
                                    value={title}
                                    onChange={e => setTitle(e.target.value)}
                                />
                                {selectedFile ? (
                                    <div className="p-10 bg-[#0a0a0a] border-2 border-dashed border-[#23A859]/30 rounded-2xl flex flex-col items-center gap-4 relative">
                                        <FaFileAlt className="text-5xl text-[#23A859]" />
                                        <p className="text-white font-black italic uppercase tracking-tight text-xl">{selectedFile.name}</p>
                                        <p className="text-[10px] text-gray-700 font-black uppercase tracking-widest">{(selectedFile.size / 1024).toFixed(1)} KB</p>
                                        <button onClick={() => setSelectedFile(null)} className="text-red-500 text-[9px] font-black uppercase tracking-widest hover:underline"><FaTimes className="inline mr-1" />Remove</button>
                                    </div>
                                ) : (
                                    <textarea
                                        className="w-full h-64 p-6 bg-black border border-white/5 rounded-xl text-white font-medium focus:border-[#23A859]/50 outline-none resize-none placeholder:text-gray-800 transition-all"
                                        placeholder="Or paste content here (min 50 characters)..."
                                        value={content}
                                        onChange={e => setContent(e.target.value)}
                                    />
                                )}
                            </div>
                            <div className="space-y-6">
                                <div className="p-8 bg-[#0a0a0a] border border-white/5 rounded-2xl flex flex-col items-center gap-5 hover:border-[#23A859]/20 transition-all">
                                    <FaUpload className="text-4xl text-[#23A859]/50" />
                                    <div className="text-center">
                                        <p className="font-black text-white italic uppercase">Upload Document</p>
                                        <p className="text-[9px] text-gray-700 font-black uppercase tracking-widest mt-1">PDF • DOCX • TXT • MD • PPTX</p>
                                    </div>
                                    <input type="file" id="study-lab-upload" className="hidden" onChange={handleFileChange} accept=".pdf,.docx,.doc,.txt,.md,.pptx,.ppt" />
                                    <label htmlFor="study-lab-upload" className="px-6 py-2.5 bg-white/5 border border-white/10 text-white rounded-lg text-[10px] font-black uppercase tracking-widest cursor-pointer hover:bg-white hover:text-black transition-all">
                                        SELECT FILE
                                    </label>
                                </div>
                                <button
                                    onClick={handleGenerate}
                                    disabled={loading || (!selectedFile && content.length < 50)}
                                    className="w-full py-8 bg-[#23A859] text-black font-black text-sm uppercase tracking-[0.3em] rounded-2xl shadow-2xl shadow-[#23A859]/20 hover:opacity-90 transition-all flex flex-col items-center gap-3 disabled:opacity-20"
                                >
                                    {loading ? (
                                        <><div className="w-8 h-8 border-4 border-black/30 border-t-black rounded-full animate-spin" /><span>PROCESSING...</span></>
                                    ) : (
                                        <><FaMagic className="text-2xl" />GENERATE STUDY MATERIAL</>
                                    )}
                                </button>
                                <div className="p-6 bg-[#0a0a0a] border border-white/5 rounded-xl space-y-3">
                                    <p className="text-[9px] font-black text-gray-700 uppercase tracking-widest">AI WILL GENERATE</p>
                                    {['Study Guide', 'Flashcard Drills', 'Practice Quiz', 'Key Concepts', 'AI Tutor Context'].map(item => (
                                        <div key={item} className="flex items-center gap-3">
                                            <div className="w-1.5 h-1.5 rounded-full bg-[#23A859]" />
                                            <span className="text-gray-400 text-sm font-medium">{item}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* GUIDE */}
                    {activeTab === 'guide' && result && (
                        <div className="prose prose-invert max-w-full bg-[#0a0a0a] border border-white/5 p-12 rounded-2xl text-gray-300 text-lg font-medium leading-relaxed">
                            {result.studyGuide.split('\n').map((line, i) => (
                                <p key={i} className={`mb-5 ${line.startsWith('---') ? 'border-t border-white/10 pt-6 mt-6' : ''}`}>
                                    {line.startsWith('---') ? null : line}
                                </p>
                            ))}
                        </div>
                    )}

                    {/* FLASHCARDS */}
                    {activeTab === 'flashcards' && result && (
                        <FlashcardViewer flashcards={result.flashcards || []} />
                    )}

                    {/* QUIZ */}
                    {activeTab === 'quiz' && result && (
                        quizDone ? (
                            <div className="bg-[#0a0a0a] border border-white/5 p-20 rounded-2xl text-center space-y-10">
                                <h3 className="text-2xl font-black text-white italic uppercase">QUIZ COMPLETE</h3>
                                <div className="text-[10rem] font-black text-white leading-none tracking-tighter">
                                    {Math.round((quizScore / (result.questions?.length || 1)) * 100)}<span className="text-[#23A859] text-5xl">%</span>
                                </div>
                                <button onClick={() => { setQuizIdx(0); setQuizScore(0); setQuizDone(false); setSelectedAnswer(null); setShowExplanation(false); }}
                                    className="px-12 py-4 bg-[#23A859] text-black rounded-xl font-black text-xs uppercase tracking-widest hover:opacity-90 transition-all">
                                    RETAKE QUIZ
                                </button>
                            </div>
                        ) : (
                            <div className="max-w-3xl mx-auto bg-[#0a0a0a] border border-white/10 p-12 rounded-2xl space-y-10">
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] font-black text-gray-700 uppercase tracking-widest">Q {quizIdx + 1} / {result.questions?.length}</span>
                                    <div className="w-32 h-1 bg-white/5"><div className="h-full bg-[#23A859]" style={{ width: `${((quizIdx + 1) / (result.questions?.length || 1)) * 100}%` }} /></div>
                                </div>
                                <h3 className="text-3xl font-black text-white italic uppercase leading-tight">{result.questions?.[quizIdx]?.question}</h3>
                                <div className="grid gap-3">
                                    {result.questions?.[quizIdx]?.options?.map((opt, i) => {
                                        const correct = result.questions[quizIdx].correctAnswer;
                                        const isSelected = selectedAnswer === i;
                                        const isCorrect = i === correct;
                                        return (
                                            <button key={i} onClick={() => handleAnswerSelect(i)}
                                                className={`p-5 rounded-xl text-left flex items-center gap-5 transition-all border font-medium ${
                                                    selectedAnswer !== null
                                                        ? isCorrect ? 'bg-[#23A859]/15 border-[#23A859] text-white'
                                                            : isSelected ? 'bg-red-500/10 border-red-500 text-white'
                                                            : 'bg-black border-white/5 text-gray-500'
                                                        : 'bg-black border-white/5 text-gray-300 hover:border-[#23A859]/30 hover:bg-[#23A859]/5'
                                                }`}>
                                                <span className={`w-8 h-8 text-xs font-black flex items-center justify-center rounded ${isCorrect && selectedAnswer !== null ? 'bg-[#23A859] text-black' : isSelected && selectedAnswer !== null ? 'bg-red-500 text-white' : 'bg-white/5'}`}>{String.fromCharCode(65+i)}</span>
                                                {opt}
                                            </button>
                                        );
                                    })}
                                </div>
                                {showExplanation && (
                                    <div className="bg-[#23A859]/10 border border-[#23A859]/20 p-5 rounded-xl">
                                        <p className="text-[10px] font-black text-[#23A859] uppercase tracking-widest mb-2">Explanation</p>
                                        <p className="text-gray-300 text-sm leading-relaxed">{result.questions?.[quizIdx]?.explanation}</p>
                                    </div>
                                )}
                                {selectedAnswer !== null && (
                                    <button onClick={nextQuestion} className="w-full py-4 bg-[#23A859] text-black rounded-xl font-black text-xs uppercase tracking-widest hover:opacity-90 transition-all">
                                        {quizIdx + 1 >= (result.questions?.length || 0) ? 'VIEW RESULTS' : 'NEXT QUESTION →'}
                                    </button>
                                )}
                            </div>
                        )
                    )}

                    {/* KEY CONCEPTS */}
                    {activeTab === 'concepts' && result && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {(result.keyConcepts || []).map((concept, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.04 }}
                                    className="p-6 bg-[#0a0a0a] border border-white/5 rounded-xl flex items-center gap-4 hover:border-[#23A859]/20 transition-all group"
                                >
                                    <div className="w-10 h-10 bg-[#23A859]/10 rounded-lg flex items-center justify-center text-[#23A859] font-black text-sm group-hover:bg-[#23A859] group-hover:text-black transition-all">
                                        {i + 1}
                                    </div>
                                    <span className="text-white font-bold leading-tight">{concept}</span>
                                </motion.div>
                            ))}
                        </div>
                    )}

                    {/* AI TUTOR */}
                    {activeTab === 'tutor' && (
                        <div className="h-[600px] bg-[#0a0a0a] border border-white/5 rounded-2xl flex flex-col overflow-hidden">
                            <div className="p-5 border-b border-white/5 flex items-center gap-4 bg-black/30">
                                <div className="w-10 h-10 bg-[#23A859]/10 border border-[#23A859]/20 rounded-xl flex items-center justify-center text-[#23A859]">
                                    <FaRobot />
                                </div>
                                <div>
                                    <p className="font-black text-white text-sm italic">FORGE AI TUTOR</p>
                                    <p className="text-[9px] text-[#23A859] font-black uppercase tracking-widest">TRAINED ON: {title || 'YOUR MATERIAL'}</p>
                                </div>
                                <FaLightbulb className="ml-auto text-[#23A859]/30 text-lg" />
                            </div>
                            <div className="flex-1 overflow-y-auto p-6 space-y-5 scrollbar-hide">
                                {tutorMessages.length === 0 && (
                                    <div className="flex flex-col items-center justify-center h-full gap-4 opacity-20">
                                        <FaRobot className="text-6xl" />
                                        <p className="font-black italic uppercase tracking-tight text-lg">Ask me anything about your material.</p>
                                    </div>
                                )}
                                {tutorMessages.map((msg, i) => (
                                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-[80%] px-5 py-4 rounded-2xl text-sm leading-relaxed ${
                                            msg.role === 'user' ? 'bg-[#23A859] text-black font-semibold' : 'bg-white/5 border border-white/5 text-gray-200'
                                        }`}>
                                            {msg.text}
                                        </div>
                                    </div>
                                ))}
                                {tutorTyping && (
                                    <div className="flex justify-start">
                                        <div className="bg-white/5 border border-white/5 px-5 py-4 rounded-2xl flex gap-1.5">
                                            {[0,0.2,0.4].map((d,i) => <div key={i} className="w-1.5 h-1.5 bg-[#23A859] rounded-full animate-bounce" style={{ animationDelay: `${d}s` }} />)}
                                        </div>
                                    </div>
                                )}
                                <div ref={tutorEndRef} />
                            </div>
                            <form onSubmit={handleTutorSend} className="p-4 border-t border-white/5 flex gap-3">
                                <input
                                    value={tutorInput}
                                    onChange={e => setTutorInput(e.target.value)}
                                    placeholder="Ask about the material..."
                                    className="flex-1 bg-white/[0.03] border border-white/10 rounded-xl px-5 py-3 text-white text-sm outline-none focus:border-[#23A859]/40 transition-all"
                                />
                                <button type="submit" disabled={!tutorInput.trim() || tutorTyping}
                                    className="w-12 h-12 bg-[#23A859] text-black rounded-xl flex items-center justify-center hover:opacity-90 disabled:opacity-30 transition-all">
                                    <FaPaperPlane />
                                </button>
                            </form>
                        </div>
                    )}
                </motion.div>
            </AnimatePresence>
        </div>
    );
};

export default AIStudyLab;
