import React from 'react';
import { motion } from 'framer-motion';

const GlassCard = ({ children, className = "", delay = 0 }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
                duration: 0.8,
                delay,
                ease: [0.16, 1, 0.3, 1]
            }}
            className={`bg-[#0a0a0a] border border-white/5 rounded-xl relative overflow-hidden group shadow-2xl transition-all hover:border-[#23A859]/20 ${className}`}
        >
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#23A859] opacity-0 blur-[60px] group-hover:opacity-10 transition-all -mr-16 -mt-16 pointer-events-none" />
            <div className="relative z-10 h-full">
                {children}
            </div>
        </motion.div>
    );
};

export default GlassCard;
