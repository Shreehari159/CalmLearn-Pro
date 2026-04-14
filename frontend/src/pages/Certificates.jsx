import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../services/api';
import { FaDownload, FaCertificate, FaFileAlt, FaCheckDouble, FaShieldAlt, FaChevronRight } from 'react-icons/fa';

const Certificates = () => {
    const documents = [
        { id: 1, title: "Master of React Development", type: "Certificate", courseId: "React", date: "Feb 15, 2026", difficulty: 'Advanced' },
        { id: 2, title: "FullStack AI Learning Resume", type: "Resume", date: "Feb 18, 2026", difficulty: 'Live Data' }
    ];

    const handleDownload = async (doc, retryCount = 0) => {
        const toastId = toast.loading(`Generating verification for ${doc.title}...`);
        try {
            const url = doc.type === 'Certificate'
                ? `/credentials/certificate/${doc.courseId}`
                : '/credentials/resume';

            const response = await api.get(url, { responseType: 'blob', timeout: 15000 });

            const blob = new Blob([response.data], { type: 'application/pdf' });
            const link = document.createElement('a');
            link.href = window.URL.createObjectURL(blob);
            link.download = `${doc.title.replace(/\s+/g, '_')}.pdf`;
            link.click();

            toast.success(`Verification protocol complete. Asset downloaded.`, { id: toastId });
        } catch (err) {
            // Retry once on transient network errors
            if (retryCount === 0 && (err.code === 'ECONNABORTED' || err.response?.status >= 500)) {
                toast.dismiss(toastId);
                return handleDownload(doc, 1);
            }
            // Friendly fallback — don't block the user
            toast.error(
                'Unable to verify credential automatically. Please ensure the link is accessible.',
                { id: toastId, duration: 5000 }
            );
            console.error('Credential download error:', err.message);
        }
    };

    return (
        <div className="max-w-7xl mx-auto space-y-20 p-6 animate-in fade-in duration-1000 pb-20">
            {/* Premium Header Container */}
            <div className="relative pt-32 pb-24 px-16 rounded-2xl bg-[#0a0a0a] border border-white/5 overflow-hidden group shadow-2xl">
                <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#23A859] opacity-[0.03] blur-[150px] -mr-48 -mt-48 transition-all group-hover:opacity-[0.06]" />
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#23A859] opacity-[0.01] blur-[100px] -ml-48 -mb-48" />

                <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-16">
                    <div className="space-y-6 flex-1 text-center md:text-left">
                        <span className="text-[10px] font-black text-[#23A859] uppercase tracking-[0.4em]">NEURAL ASSET VERIFICATION</span>
                        <h1 className="text-8xl font-black text-white tracking-tighter italic uppercase leading-none transform -skew-x-2">VERIFIED <br /><span className="text-[#23A859]">CREDENTIALS</span></h1>
                        <p className="text-gray-500 font-bold text-xl tracking-tight max-w-xl mx-auto md:mx-0">Extract industry-grade certificates and AI-curated performance logs verified by real-time neural audits.</p>
                    </div>

                    <div className="flex gap-6 shrink-0">
                        <div className="p-10 bg-black border border-white/5 rounded-xl shadow-2xl relative overflow-hidden group/box min-w-[180px]">
                            <div className="absolute top-0 right-0 w-16 h-16 bg-[#23A859] opacity-[0.02] filter blur-xl group-hover/box:opacity-[0.08]" />
                            <p className="text-6xl font-black text-white italic tracking-tighter leading-none mb-4">09</p>
                            <p className="text-[10px] text-gray-700 font-black uppercase tracking-widest leading-loose">VERIFIED<br />ASSETS</p>
                        </div>
                        <div className="p-10 bg-[#23A859]/5 border border-[#23A859]/20 rounded-xl flex flex-col items-center justify-center min-w-[180px] shadow-2xl">
                            <FaShieldAlt className="text-5xl text-[#23A859] mb-4 drop-shadow-[0_0_20px_rgba(35,168,89,0.3)] animate-pulse" />
                            <p className="text-[10px] text-[#23A859] font-black uppercase tracking-widest italic">SECURED HUB</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
                <main className="lg:col-span-8 space-y-12">
                    <div className="flex items-center gap-4 px-2">
                        <div className="w-8 h-[1px] bg-[#23A859]" />
                        <h2 className="text-2xl font-black text-white italic tracking-tighter uppercase flex items-center gap-4">
                            <FaCertificate className="text-[#23A859]" /> UNLOCKED DIGITAL ASSETS
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        {documents.map((doc, i) => (
                            <motion.div
                                key={doc.id}
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                            >
                                <div className="group bg-[#0a0a0a] border border-white/5 rounded-xl overflow-hidden hover:border-[#23A859]/30 transition-all flex flex-col h-full relative shadow-2xl active:scale-[0.98]">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-[#23A859] opacity-0 blur-[60px] group-hover:opacity-10 transition-all -mr-16 -mt-16" />

                                    <div className="aspect-[4/3] bg-black relative p-12 flex flex-col justify-between border-b border-white/5 overflow-hidden">
                                        <div className="absolute inset-0 opacity-[0.03] pattern-grid group-hover:opacity-[0.06] transition-opacity" />
                                        <div className="flex justify-between items-start relative z-10">
                                            <div className="w-14 h-14 bg-white/[0.03] border border-white/5 rounded-lg flex items-center justify-center text-xl font-black italic text-[#23A859] transform -rotate-3 group-hover:rotate-0 transition-transform">CLP</div>
                                            <span className="text-[9px] font-black text-gray-800 uppercase tracking-widest">SERIAL: #NRL-{new Date().getFullYear()}-{doc.id}</span>
                                        </div>
                                        <div className="space-y-4 relative z-10 transform -skew-x-2">
                                            <p className="text-[9px] text-[#23A859] font-black uppercase tracking-[0.4em] mb-2">{doc.difficulty}</p>
                                            <h3 className="text-4xl font-black text-white leading-[0.9] tracking-tighter italic uppercase group-hover:text-[#23A859] transition-colors">{doc.title}</h3>
                                        </div>
                                        <div className="flex items-center gap-4 relative z-10 opacity-40 group-hover:opacity-100 transition-opacity">
                                            <div className="px-3 py-1 bg-white/5 border border-white/10 rounded text-[9px] font-black text-gray-600 uppercase tracking-widest tracking-widest">{doc.date}</div>
                                            <FaCheckDouble className="text-[#23A859] text-sm" />
                                        </div>
                                    </div>

                                    <div className="p-10 space-y-8 flex-1 flex flex-col justify-between bg-black relative z-10">
                                        <p className="text-gray-600 text-[11px] font-black uppercase leading-relaxed italic tracking-tight">
                                            "THIS DOCUMENT SERVES AS PROOF OF NEURAL MASTERY IN {doc.courseId || 'CORE SYSTEMS'} VERIFIED AT 60FPS DATA RATES."
                                        </p>
                                        <button
                                            onClick={() => handleDownload(doc)}
                                            className="w-full py-5 bg-[#23A859] text-black font-black text-[10px] uppercase tracking-[0.3em] rounded-lg flex items-center justify-center gap-4 hover:scale-[1.02] shadow-[0_10px_30px_rgba(35,168,89,0.2)] transition-all active:scale-95"
                                        >
                                            <FaDownload className="text-sm" /> EXTRACT ASSET
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </main>

                <aside className="lg:col-span-4 space-y-12">
                    <section className="p-12 rounded-xl border border-white/5 bg-[#0a0a0a] space-y-10 shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-[#23A859] opacity-[0.02] filter blur-3xl pointer-events-none" />
                        <div className="space-y-4">
                            <h3 className="text-xl font-black text-white italic uppercase tracking-tighter flex items-center gap-4 leading-none">
                                <FaFileAlt className="text-[#23A859]" /> NEURAL <br />AUDIT REPORT
                            </h3>
                            <p className="text-gray-500 text-sm font-bold leading-relaxed italic uppercase tracking-tight">
                                Need a custom performance breakdown for enterprise review? Request an AI-compiled summary.
                            </p>
                        </div>
                        <button className="w-full py-5 bg-white/5 border border-white/10 text-gray-700 font-extrabold rounded-lg hover:text-white hover:border-white/20 transition-all text-[9px] uppercase tracking-[0.4em] active:scale-95">
                            INITIATE CUSTOM REPORT
                        </button>
                    </section>

                    <div className="p-12 rounded-xl bg-gradient-to-br from-[#23A859]/20 to-black border border-[#23A859]/10 text-white relative overflow-hidden group shadow-2xl">
                        <div className="absolute inset-0 bg-black/40 group-hover:bg-transparent transition-all duration-1000" />
                        <div className="relative z-10 space-y-8">
                            <FaShieldAlt className="text-5xl text-[#23A859] opacity-40 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700" />
                            <div className="space-y-2">
                                <h3 className="text-3xl font-black italic tracking-tighter uppercase leading-[0.9]">ENTERPRISE <br /><span className="text-[#23A859]">VERIFICATION</span></h3>
                            </div>
                            <p className="text-xs font-black text-gray-600 uppercase tracking-widest leading-loose">Share your public profile link with recruiters for real-time verification.</p>
                            <button className="px-8 py-3 bg-[#23A859] text-black font-black rounded-lg text-[10px] uppercase tracking-[0.2em] shadow-2xl active:scale-95 transition-all">COPY VERIFICATION LINK</button>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default Certificates;
