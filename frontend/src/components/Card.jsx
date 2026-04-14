import React from 'react';

const Card = ({ title, value, icon, color }) => {
    // TKS Aesthetic version of the generic Card component
    return (
        <div className="bg-[#0a0a0a] border border-white/5 rounded-xl p-8 flex items-center justify-between relative overflow-hidden group hover:border-[#23A859]/20 transition-all shadow-xl">
            {/* Background Glow Effect */}
            <div className="absolute -right-12 -top-12 w-32 h-32 bg-[#23A859] opacity-0 blur-[60px] group-hover:opacity-10 transition-all pointer-events-none" />

            <div className="relative z-10 space-y-2">
                <h3 className="text-gray-600 text-[10px] font-black uppercase tracking-[0.3em] italic">{title}</h3>
                <p className="text-4xl font-black text-white italic tracking-tighter leading-none transform -skew-x-1">{value}</p>
            </div>
            <div className={`text-3xl text-[#23A859] p-5 bg-white/[0.02] border border-white/5 rounded-lg group-hover:scale-110 group-hover:bg-[#23A859]/10 transition-all relative z-10`}>
                {icon}
            </div>
        </div>
    );
};

export default Card;
