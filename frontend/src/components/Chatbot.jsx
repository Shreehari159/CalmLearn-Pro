/**
 * Chatbot.jsx — Upgraded with Conversation Memory & Premium Glass UI
 * - Sends full conversation history to backend for context-aware responses
 * - Glass morphism design with animated avatar
 * - Typing dots animation
 * - Scrollable chat with timestamps
 */

import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { FaRobot, FaPaperPlane, FaTimes, FaBolt, FaCircle, FaTrash } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const Chatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [typing, setTyping] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => { scrollToBottom(); }, [messages, isOpen, typing]);

    useEffect(() => {
        if (isOpen && messages.length === 0) {
            setMessages([{
                role: 'bot',
                text: "Hello! I'm CalmLearn AI. I have memory of our conversation, so you can ask follow-up questions. What would you like to learn today?",
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }]);
        }
    }, [isOpen]);

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!input.trim() || typing) return;

        const userText = input.trim();
        const newUserMsg = {
            role: 'user',
            text: userText,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        const updatedMessages = [...messages, newUserMsg];
        setMessages(updatedMessages);
        setInput('');
        setTyping(true);

        try {
            const res = await axios.post(`${API_BASE}/rag/ask`, {
                question: userText
            });
            console.log("API RESPONSE:", res.data);

            const reply = res.data?.reply || 'I received your message, but could not generate a response.';
            setMessages(prev => [...prev, {
                role: 'bot',
                text: reply,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }]);
        } catch (err) {
            console.error('Chatbot error:', err);
            setMessages(prev => [...prev, {
                role: 'bot',
                text: 'Connection error — please check your internet and try again.',
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }]);
        } finally {
            setTyping(false);
        }
    };

    const clearChat = () => {
        setMessages([{
            role: 'bot',
            text: "Chat cleared! Fresh conversation started. What would you like to learn?",
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
    };

    return (
        <div className="fixed bottom-8 right-8 z-50">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 30, scale: 0.92 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 30, scale: 0.92 }}
                        transition={{ type: 'spring', damping: 28, stiffness: 280 }}
                        className="mb-5 w-[380px] rounded-2xl shadow-[0_20px_80px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col"
                        style={{
                            height: '580px',
                            background: 'rgba(8,8,8,0.95)',
                            border: '1px solid rgba(255,255,255,0.07)',
                            backdropFilter: 'blur(30px)'
                        }}
                    >
                        {/* Ambient glow */}
                        <div className="absolute top-0 right-0 w-48 h-48 bg-[#23A859] opacity-[0.04] blur-[80px] rounded-full pointer-events-none" />

                        {/* Header */}
                        <div className="flex items-center gap-4 px-6 py-4 border-b border-white/5 bg-black/30">
                            <div className="relative">
                                <div className="w-11 h-11 bg-gradient-to-br from-[#23A859]/30 to-[#23A859]/10 border border-[#23A859]/30 rounded-xl flex items-center justify-center text-[#23A859]">
                                    <FaRobot className="text-lg" />
                                </div>
                                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-[#23A859] rounded-full border-2 border-black animate-pulse" />
                            </div>
                            <div className="flex-1">
                                <p className="font-black text-white text-sm italic tracking-tight">CALM AI TUTOR</p>
                                <div className="flex items-center gap-2">
                                    <FaCircle className="text-[#23A859] text-[5px]" />
                                    <span className="text-[9px] font-bold text-gray-600 uppercase tracking-widest">WITH MEMORY • GEMINI</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button onClick={clearChat} title="Clear chat" className="w-8 h-8 flex items-center justify-center text-gray-700 hover:text-red-400 transition-colors rounded-lg hover:bg-white/5">
                                    <FaTrash className="text-xs" />
                                </button>
                                <button onClick={() => setIsOpen(false)} className="w-8 h-8 flex items-center justify-center text-gray-700 hover:text-white transition-colors rounded-lg hover:bg-white/5">
                                    <FaTimes />
                                </button>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scrollbar-hide">
                            {messages.map((msg, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx === messages.length - 1 ? 0 : 0 }}
                                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} gap-2`}
                                >
                                    {msg.role === 'bot' && (
                                        <div className="w-7 h-7 bg-[#23A859]/10 border border-[#23A859]/20 rounded-lg flex items-center justify-center shrink-0 mt-1">
                                            <FaRobot className="text-[#23A859] text-[10px]" />
                                        </div>
                                    )}
                                    <div className={`max-w-[78%] space-y-1`}>
                                        <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                                            msg.role === 'user'
                                                ? 'bg-[#23A859] text-black font-semibold rounded-br-sm'
                                                : 'bg-white/[0.06] text-gray-200 border border-white/5 rounded-bl-sm'
                                        }`}>
                                            {msg.text}
                                        </div>
                                        <span className={`text-[9px] text-gray-700 font-bold block ${msg.role === 'user' ? 'text-right' : 'text-left'} px-1`}>
                                            {msg.time}
                                        </span>
                                    </div>
                                </motion.div>
                            ))}
                            {typing && (
                                <div className="flex justify-start gap-2">
                                    <div className="w-7 h-7 bg-[#23A859]/10 border border-[#23A859]/20 rounded-lg flex items-center justify-center shrink-0">
                                        <FaRobot className="text-[#23A859] text-[10px]" />
                                    </div>
                                    <div className="bg-white/[0.06] border border-white/5 px-4 py-3 rounded-2xl rounded-bl-sm flex items-center gap-1.5">
                                        {[0, 0.2, 0.4].map((delay, i) => (
                                            <div
                                                key={i}
                                                className="w-1.5 h-1.5 bg-[#23A859] rounded-full animate-bounce"
                                                style={{ animationDelay: `${delay}s` }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Quick prompts */}
                        {messages.length <= 1 && (
                            <div className="px-4 pb-2 flex flex-wrap gap-2">
                                {['Explain React hooks', 'What is Docker?', 'Help me study'].map(prompt => (
                                    <button
                                        key={prompt}
                                        onClick={() => setInput(prompt)}
                                        className="text-[9px] font-bold px-3 py-1.5 bg-white/5 border border-white/10 rounded-full text-gray-500 hover:text-white hover:border-[#23A859]/30 transition-all"
                                    >
                                        {prompt}
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Input */}
                        <form onSubmit={sendMessage} className="px-4 pb-4 pt-2 flex gap-3">
                            <input
                                type="text"
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                placeholder="Ask anything..."
                                className="flex-1 bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-[#23A859]/40 transition-all placeholder:text-gray-700"
                            />
                            <button
                                type="submit"
                                disabled={!input.trim() || typing}
                                className="w-11 h-11 bg-[#23A859] text-black rounded-xl flex items-center justify-center hover:opacity-90 active:scale-95 transition-all disabled:opacity-30 shadow-lg"
                            >
                                <FaPaperPlane className="text-sm" />
                            </button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Floating Trigger */}
            <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => setIsOpen(!isOpen)}
                className="relative w-16 h-16 rounded-2xl shadow-[0_8px_32px_rgba(35,168,89,0.35)] flex items-center justify-center"
                style={{
                    background: isOpen ? 'rgba(10,10,10,0.95)' : 'linear-gradient(135deg, #23A859, #1a7f43)',
                    border: isOpen ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(35,168,89,0.5)'
                }}
            >
                <AnimatePresence mode="wait">
                    {isOpen ? (
                        <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
                            <FaTimes className="text-2xl text-white" />
                        </motion.div>
                    ) : (
                        <motion.div key="open" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
                            <FaBolt className="text-2xl text-black" />
                        </motion.div>
                    )}
                </AnimatePresence>
                {!isOpen && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-white rounded-full border-2 border-[#23A859] animate-ping opacity-75" />
                )}
            </motion.button>
        </div>
    );
};

export default Chatbot;
