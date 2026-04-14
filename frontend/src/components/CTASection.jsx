import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaArrowRight, FaRocket, FaChevronRight } from 'react-icons/fa';

const CTASection = () => {
    return (
        <div className="relative z-10 flex flex-col items-center justify-center min-h-[80vh] px-6 text-center py-32 bg-black overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[1px] bg-gradient-to-r from-transparent via-[#23A859] to-transparent opacity-30" />

            {/* Animated Badge */}
            <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="flex items-center gap-3 px-6 py-2 mb-12 rounded-full bg-white/[0.02] border border-white/10 backdrop-blur-md"
            >
                <FaRocket className="text-[#23A859] text-[10px]" />
                <span className="text-[10px] font-black tracking-[0.4em] text-gray-500 uppercase">EVOLUTIONARY PROTOCOL v2.0</span>
            </motion.div>

            {/* Premium Typography */}
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-6xl"
            >
                <h1 className="mb-12 text-7xl md:text-[9rem] font-black leading-[0.85] tracking-tighter text-white italic uppercase transform -skew-x-2">
                    MASTER SKILLS.<br />
                    CODE REALITY.<br />
                    <span className="text-[#23A859]">
                        ASCEND FASTER.
                    </span>
                </h1>

                <p className="max-w-2xl mx-auto mb-16 text-xl font-bold text-gray-500 md:text-2xl tracking-tight leading-relaxed italic uppercase">
                    Interactive modules, AI-audited performance, and high-frequency career evolution.
                </p>

                {/* Interactive Buttons */}
                <div className="flex flex-col items-center justify-center gap-8 sm:flex-row">
                    <Link to="/register">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="relative flex items-center gap-4 px-12 py-6 font-black text-[11px] uppercase tracking-[0.3em] text-black bg-[#23A859] rounded-lg shadow-[0_20px_50px_rgba(35,168,89,0.3)] transition-all duration-300 active:scale-95"
                        >
                            <span className="relative z-10">INITIALIZE MISSION</span>
                            <FaChevronRight className="relative z-10" />
                        </motion.button>
                    </Link>

                    <Link to="/learning">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="px-12 py-6 font-black text-[11px] uppercase tracking-[0.3em] text-white border border-white/10 rounded-lg hover:bg-white/5 transition-all duration-300 active:scale-95"
                        >
                            EXPLORE FORGE
                        </motion.button>
                    </Link>
                </div>
            </motion.div>

            <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-black to-transparent pointer-events-none" />
        </div>
    );
};

export default CTASection;
