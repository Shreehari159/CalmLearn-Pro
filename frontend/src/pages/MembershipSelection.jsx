import React, { useContext, useState } from 'react';
import { motion } from 'framer-motion';
import { FaCheck, FaBolt, FaCrown, FaUserShield, FaArrowRight, FaChevronRight } from 'react-icons/fa';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

const MembershipSelection = () => {
    const { user, setUser } = useContext(AuthContext);
    const [loading, setLoading] = useState(false);

    const tiers = [
        {
            name: 'Normal',
            price: '$0',
            frequency: '/month',
            description: 'Foundational access to core intelligence modules.',
            icon: <FaUserShield className="text-gray-400" />,
            features: [
                'Basic Course Access',
                'Community Signal Hub',
                'Daily Challenges',
                'Basic Analytics'
            ],
            color: '#9ca3af',
            accent: 'rgba(156, 163, 175, 0.1)'
        },
        {
            name: 'Pro',
            price: '$29',
            frequency: '/month',
            description: 'Advanced protocols for serious neural development.',
            icon: <FaBolt className="text-[#23A859]" />,
            features: [
                'All Course Access',
                'AI Career Interrogator',
                'Verified Certificates',
                'Priority Processing',
                'Advanced Analytics Heatmaps'
            ],
            color: '#23A859',
            accent: 'rgba(35, 168, 89, 0.1)',
            popular: true
        },
        {
            name: 'Elite',
            price: '$99',
            frequency: '/month',
            description: 'The pinnacle of cognitive evolution. Full ecosystem sync.',
            icon: <FaCrown className="text-yellow-500" />,
            features: [
                '1-on-1 Mentor Sync',
                'Exclusive Beta Modules',
                'White-Glove Support',
                'Unlimited AI Generation',
                'Lifetime Achievement Logging',
                'Custom Mastery Paths'
            ],
            color: '#eab308',
            accent: 'rgba(234, 179, 8, 0.1)'
        }
    ];

    const handleUpgrade = async (tierName) => {
        if (user?.membershipTier === tierName) {
            toast.error(`ALREADY SYNCHRONIZED TO ${tierName.toUpperCase()} PROTOCOL.`);
            return;
        }

        setLoading(true);
        try {
            const res = await api.put('/user/membership', { tier: tierName });
            if (res.data.success) {
                setUser({ ...user, membershipTier: tierName });
                toast.success(`MISSION SUCCESS. ${tierName.toUpperCase()} PROTOCOL INITIALIZED.`);
            }
        } catch (err) {
            toast.error('CONNECTION INTERRUPTED. RETRY PROTOCOL.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto p-6 space-y-20 py-20 animate-in fade-in duration-1000">
            <header className="text-center space-y-6">
                <span className="text-[10px] font-black text-[#23A859] uppercase tracking-[0.5em]">ACCESSION PROTOCOLS</span>
                <h1 className="text-8xl font-black text-white tracking-tighter italic uppercase leading-none transform -skew-x-2">
                    SELECT YOUR <span className="text-[#23A859]">TIER</span>
                </h1>
                <p className="text-gray-500 font-bold text-xl tracking-tight max-w-2xl mx-auto">Calibrate your access level to the CalmLearn ecosystem.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                {tiers.map((tier, i) => (
                    <motion.div
                        key={tier.name}
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className={`group relative bg-[#0a0a0a] border ${tier.popular ? 'border-[#23A859]' : 'border-white/5'} rounded-2xl p-10 flex flex-col justify-between hover:border-[#23A859]/30 transition-all shadow-2xl overflow-hidden`}
                    >
                        {tier.popular && (
                            <div className="absolute top-0 right-0 bg-[#23A859] text-black text-[9px] font-black uppercase px-6 py-2 rounded-bl-xl tracking-widest italic">
                                RECOMMENDED
                            </div>
                        )}

                        <div className="absolute -right-20 -top-20 w-64 h-64 blur-[100px] opacity-[0.05]" style={{ backgroundColor: tier.color }} />

                        <div className="space-y-8 relative z-10">
                            <div className="flex justify-between items-start">
                                <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-3xl">
                                    {tier.icon}
                                </div>
                                <div className="text-right">
                                    <p className="text-4xl font-black text-white italic tracking-tighter">{tier.price}</p>
                                    <p className="text-[10px] text-gray-700 font-black uppercase tracking-widest">{tier.frequency}</p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <h3 className="text-3xl font-black text-white italic uppercase tracking-tighter">{tier.name}</h3>
                                <p className="text-gray-500 text-sm font-bold leading-relaxed">{tier.description}</p>
                            </div>

                            <div className="space-y-4 pt-4">
                                {tier.features.map((feature, idx) => (
                                    <div key={idx} className="flex items-center gap-4 group/item">
                                        <div className="w-5 h-5 rounded-full bg-white/5 flex items-center justify-center border border-white/5 group-hover/item:border-[#23A859]/20 transition-all">
                                            <FaCheck className="text-[8px] text-[#23A859]" />
                                        </div>
                                        <span className="text-[11px] font-black text-gray-600 uppercase tracking-widest group-hover/item:text-white transition-all">{feature}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="pt-12 relative z-10">
                            <button
                                onClick={() => handleUpgrade(tier.name)}
                                disabled={loading || user?.membershipTier === tier.name}
                                className={`w-full py-5 rounded-xl font-black text-[10px] uppercase tracking-[0.3em] flex items-center justify-center gap-3 transition-all active:scale-95 shadow-2xl ${user?.membershipTier === tier.name ? 'bg-white/5 border border-white/10 text-gray-700' : 'bg-[#23A859] text-black hover:scale-[1.02] shadow-[#23A859]/20'}`}
                            >
                                {user?.membershipTier === tier.name ? 'PROTOCOL ACTIVE' : 'INITIALIZE SYNC'}
                                {user?.membershipTier !== tier.name && <FaChevronRight className="text-[8px]" />}
                            </button>
                        </div>
                    </motion.div>
                ))}
            </div>

            <section className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-16 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#23A859] opacity-[0.02] blur-[150px] pointer-events-none group-hover:opacity-[0.05] transition-all duration-1000" />
                <div className="flex flex-col md:flex-row justify-between items-center gap-10 relative z-10">
                    <div className="space-y-4">
                        <h2 className="text-5xl font-black text-white italic uppercase tracking-tighter leading-none">ENTERPRISE <span className="text-[#23A859]">DEPLOYMENT</span></h2>
                        <p className="text-gray-500 font-bold text-lg">Custom infrastructure for high-performance teams. Deploy CalmLearn at scale.</p>
                    </div>
                    <button className="px-12 py-5 bg-white/5 border border-white/10 text-white font-black text-[10px] uppercase tracking-[0.4em] rounded-xl hover:bg-white/10 transition-all italic active:scale-95">
                        CONTACT COMMAND <FaArrowRight className="inline ml-2" />
                    </button>
                </div>
            </section>
        </div>
    );
};

export default MembershipSelection;
