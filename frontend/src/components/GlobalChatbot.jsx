/**
 * GlobalChatbot.jsx
 * A floating, animated AI chatbot integrated with Gemini API.
 * Features:
 * - Persistent floating toggle button
 * - Animated open/close
 * - Localized chat history
 * - Typing indicators
 * - Specialized e-learning assistant persona
 */

import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { FaRobot, FaPaperPlane, FaTimes, FaShieldAlt, FaCircle, FaUserAstronaut } from 'react-icons/fa';
import toast from 'react-hot-toast';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const GlobalChatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState(() => {
        const saved = sessionStorage.getItem('calmlearn_chat_history');
        return saved ? JSON.parse(saved) : [];
    });
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        sessionStorage.setItem('calmlearn_chat_history', JSON.stringify(messages));
        if (isOpen) {
            scrollToBottom();
            if (messages.length === 0) {
                setMessages([
                    {
                        sender: 'bot',
                        text: "Hello! I'm your CalmLearn AI Assistant. How can I help you in your learning journey today? I can explain programming concepts, help with quizzes, or summarize topics for you.",
                        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    }
                ]);
            }
        }
    }, [isOpen, messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || isTyping) return;

        const userMessage = {
            sender: 'user',
            text: input,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        setMessages((prev) => [...prev, userMessage]);
        setInput('');
        setIsTyping(true);

        try {
            // Calls Groq-powered RAG endpoint
            const response = await axios.post(`${API_BASE}/rag/ask`, { question: userMessage.text });
            console.log("API RESPONSE:", response.data);

            const botMessage = {
                sender: 'bot',
                text: response.data?.reply || "I'm processing your request. Please try again in a moment.",
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };

            setMessages((prev) => [...prev, botMessage]);
        } catch (error) {
            console.error('Chatbot Error:', error);
            toast.error('AI service temporarily unavailable.');
            setMessages((prev) => [
                ...prev,
                {
                    sender: 'bot',
                    text: "I'm having trouble connecting right now. Please check your connection or try again later.",
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                }
            ]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <>
            <div className="fixed bottom-6 right-6 z-[9999]">
                <AnimatePresence>
                    {isOpen && (
                        <motion.div
                            initial={{ opacity: 0, y: 50, scale: 0.9, transformOrigin: 'bottom right' }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 50, scale: 0.9 }}
                            className="bg-[#0a0a0a] w-[380px] h-[550px] rounded-2xl border border-white/10 shadow-[0_20px_80px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden mb-6"
                        >
                            {/* Header */}
                            <div className="p-6 bg-black border-b border-white/5 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 bg-[#23A859]/10 rounded-lg flex items-center justify-center text-[#23A859] border border-[#23A859]/20 shadow-[0_0_20px_rgba(35,168,89,0.1)]">
                                        <FaRobot className="text-xl" />
                                    </div>
                                    <div>
                                        <h3 className="text-white font-black italic uppercase tracking-tighter leading-none">Global Tutor</h3>
                                        <div className="flex items-center gap-2 mt-1">
                                            <FaCircle className="text-[#23A859] text-[6px] animate-pulse" />
                                            <span className="text-[9px] text-gray-500 font-black uppercase tracking-widest">Neural Link Active</span>
                                        </div>
                                    </div>
                                </div>
                                <button onClick={() => setIsOpen(false)} className="text-gray-500 hover:text-white transition-colors">
                                    <FaTimes className="text-xl" />
                                </button>
                            </div>

                            {/* Chat Body */}
                            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
                                {messages.map((msg, idx) => (
                                    <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                        <div className="max-w-[85%] space-y-1">
                                            <div
                                                className={`p-4 rounded-xl text-sm font-bold tracking-tight leading-relaxed ${msg.sender === 'user'
                                                        ? 'bg-[#23A859]/10 border border-[#23A859]/20 text-white'
                                                        : 'bg-black border border-white/5 text-gray-300'
                                                    }`}
                                            >
                                                {msg.text}
                                            </div>
                                            <p className={`text-[8px] font-black uppercase tracking-widest text-gray-700 ${msg.sender === 'user' ? 'text-right' : 'text-left'}`}>
                                                {msg.timestamp}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                                {isTyping && (
                                    <div className="flex justify-start">
                                        <div className="bg-black border border-white/5 p-4 rounded-xl flex items-center gap-2">
                                            <div className="w-1.5 h-1.5 bg-[#23A859] rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                                            <div className="w-1.5 h-1.5 bg-[#23A859] rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                                            <div className="w-1.5 h-1.5 bg-[#23A859] rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                                        </div>
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Input Area */}
                            <form onSubmit={handleSend} className="p-6 bg-black border-t border-white/5 flex gap-4">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    placeholder="TRANSMIT MESSAGE..."
                                    className="flex-1 bg-white/[0.02] border border-white/5 rounded-xl px-5 py-3 text-xs font-bold text-white outline-none focus:border-[#23A859]/30 transition-all uppercase italic"
                                />
                                <button
                                    type="submit"
                                    disabled={!input.trim() || isTyping}
                                    className="w-12 h-12 bg-[#23A859] text-black rounded-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-lg disabled:opacity-20"
                                >
                                    <FaPaperPlane className="text-sm" />
                                </button>
                            </form>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Global Floating Toggle */}
                <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setIsOpen(!isOpen)}
                    className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-2xl transition-all border-2 ${isOpen ? 'bg-black border-white/10' : 'bg-[#23A859] border-[#23A859]'
                        }`}
                >
                    {isOpen ? (
                        <FaTimes className="text-2xl text-white" />
                    ) : (
                        <div className="relative">
                            <FaRobot className="text-3xl text-black" />
                            <div className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full animate-ping" />
                            <div className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full" />
                        </div>
                    )}
                </motion.button>
            </div>
        </>
    );
};

export default GlobalChatbot;
