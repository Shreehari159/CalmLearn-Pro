import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import GlassCard from '../components/GlassCard';
import FocusMode from '../components/FocusMode';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthContext } from '../context/AuthContext';
import { FaRocket, FaHistory, FaBullseye, FaBell, FaLightbulb, FaPlayCircle, FaChevronRight, FaGlobeAmericas } from 'react-icons/fa';
import toast from 'react-hot-toast';
import Confetti from 'react-confetti';
import { useWindowSize } from 'react-use';

const Dashboard = () => {
    const { user } = useContext(AuthContext);
    const { width, height } = useWindowSize();
    const [quickData, setQuickData] = useState({ resumeLearning: null, weeklyChallenge: null });
    const [stats, setStats] = useState({
        streak: 0,
        recommendation: "Welcome! Start a focus session to begin your journey.",
        weeklyGoal: 75,
        lastActivity: "No recent activity",
        reminders: ["Revise React Hooks", "Prepare for System Design Quiz"],
        velocity: [12, 19, 15, 22, 18, 25, 30] // Mock sparkline data
    });
    const [loading, setLoading] = useState(true);
    const [showConfetti, setShowConfetti] = useState(false);

    const fetchData = async () => {
        try {
            // Fetch individually to avoid one failure blocking everything
            const fetchResults = await Promise.allSettled([
                api.get('/ai-coach/insight'),
                api.get('/progress'),
                api.get('/user/quick-access')
            ]);

            const [coachRes, progressRes, quickRes] = fetchResults;

            if (progressRes.status === 'fulfilled') {
                const pData = progressRes.value.data;
                setStats(prev => ({
                    ...prev,
                    streak: pData?.streak || 0,
                    lastActivity: pData?.activityLog?.[0] || "Just joined"
                }));
            }

            if (coachRes.status === 'fulfilled') {
                setStats(prev => ({
                    ...prev,
                    recommendation: coachRes.value.data?.insight || prev.recommendation
                }));
            }

            if (quickRes.status === 'fulfilled' && quickRes.value.data?.data) {
                setQuickData(quickRes.value.data.data);
            }

        } catch (err) {
            console.error('Dashboard Sync Error:', err);
            toast.error('Failed to sync some dashboard data');
        } finally {
            // Ensure loading is ALWAYS set to false after 500ms even if things failed
            setTimeout(() => setLoading(false), 500);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleChallengeComplete = async () => {
        try {
            await api.post('/user/challenge/complete');
            setShowConfetti(true);
            toast.success('Challenge Completed! +500 XP');
            fetchData();
            setTimeout(() => setShowConfetti(false), 5000);
        } catch (err) {
            toast.error('Failed to update challenge');
        }
    };

    if (loading) return (
        <div className="flex flex-col justify-center items-center h-full gap-8 py-40 bg-black min-h-screen">
            <div className="w-20 h-20 border-2 border-[#23A859]/10 border-t-[#23A859] rounded-full animate-spin shadow-[0_0_50px_rgba(35,168,89,0.1)]" />
            <div className="text-center">
                <p className="text-3xl font-black text-white italic tracking-tighter uppercase">INITIALIZING HUB</p>
                <div className="flex justify-center gap-1 mt-2">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="w-1.5 h-1.5 bg-[#23A859] rounded-full animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
                    ))}
                </div>
            </div>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto space-y-16 animate-in fade-in duration-1000 pb-20 px-4">
            {showConfetti && <Confetti width={width} height={height} recycle={false} colors={['#23A859', '#1a1a1a', '#ffffff']} />}

            <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-12 pt-8">
                <div className="space-y-4">
                    <span className="text-[10px] font-black text-[#23A859] uppercase tracking-[0.4em] block">OPERATIONAL DASHBOARD</span>
                    <h1 className="text-8xl font-black text-white tracking-tighter italic leading-none transform -skew-x-2">
                        PULSE, <span className="text-[#23A859] uppercase">{user?.name || user?.username || 'EXPLORER'}</span>.
                    </h1>
                    <p className="text-gray-500 font-bold text-xl tracking-tight max-w-2xl">Visual intelligence core active. System synchronization complete.</p>
                </div>

                <div className="flex gap-4">
                    <div className="flex items-center gap-8 bg-[#0a0a0a] border border-white/5 p-8 rounded-2xl shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-[#23A859] opacity-5 blur-[50px] -mr-16 -mt-16 group-hover:opacity-10 transition-opacity" />
                        <div className="relative">
                            <div className="text-6xl drop-shadow-[0_0_20px_rgba(35,168,89,0.3)] filter grayscale hover:grayscale-0 transition-all duration-500 cursor-default">🔥</div>
                            <div className="absolute -top-1 -right-1 w-4 h-4 bg-[#23A859] rounded-full border-4 border-black animate-pulse" />
                        </div>
                        <div>
                            <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mb-1">CURRENT STREAK</p>
                            <p className="text-4xl font-black text-white tracking-tighter italic">{stats.streak} DAYS</p>
                        </div>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                <div className="lg:col-span-8 space-y-12">
                    {/* Hero Action Card: AI Insight */}
                    <motion.div
                        whileHover={{ y: -5 }}
                        className="relative group overflow-hidden rounded-2xl bg-[#0a0a0a] border border-white/5 p-12"
                    >
                        <div className="absolute top-0 right-0 w-96 h-96 bg-[#23A859] opacity-[0.03] blur-[120px] -mr-48 -mt-48 transition-all group-hover:opacity-10" />
                        <div className="flex flex-col md:flex-row items-center gap-12 relative z-10">
                            <div className="p-6 bg-[#23A859]/5 rounded-2xl border border-[#23A859]/10 shadow-[0_0_30px_rgba(35,168,89,0.05)]">
                                <FaLightbulb className="text-5xl text-[#23A859]" />
                            </div>
                            <div className="space-y-6 text-center md:text-left">
                                <div className="flex items-center justify-center md:justify-start gap-3">
                                    <span className="w-2 h-2 bg-[#23A859] rounded-full animate-ping" />
                                    <span className="text-[10px] font-black text-[#23A859] uppercase tracking-[0.3em]">Neural Recommendation</span>
                                </div>
                                <h3 className="text-4xl font-black text-white leading-[1.1] tracking-tighter italic max-w-2xl">
                                    "{stats.recommendation}"
                                </h3>
                                <div className="flex justify-center md:justify-start gap-10 pt-2 border-t border-white/5 mt-6">
                                    <div className="flex flex-col">
                                        <span className="text-[9px] font-black text-gray-600 uppercase tracking-widest mb-1">CONFIDENCE</span>
                                        <span className="text-white font-black text-lg">98.4<span className="text-[#23A859]">%</span></span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[9px] font-black text-gray-600 uppercase tracking-widest mb-1">LATENCY</span>
                                        <span className="text-white font-black text-lg">14<span className="text-[#23A859]">ms</span></span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        {/* Learning Velocity Sparkline */}
                        <div className="p-10 bg-[#0a0a0a] border border-white/5 rounded-2xl group relative overflow-hidden">
                            <div className="flex items-center justify-between mb-10">
                                <div>
                                    <p className="text-[10px] text-gray-600 font-extrabold uppercase tracking-widest mb-1">METRICS</p>
                                    <h3 className="text-2xl font-black text-white tracking-tighter italic uppercase">Learning <span className="text-[#23A859]">Velocity</span></h3>
                                </div>
                                <span className="text-[10px] font-black text-[#23A859] bg-[#23A859]/10 px-4 py-1.5 rounded-full border border-[#23A859]/20 uppercase tracking-widest">+24% TREND</span>
                            </div>
                            <div className="h-32 flex items-end gap-2 px-2">
                                {stats.velocity.map((v, i) => (
                                    <motion.div
                                        key={i}
                                        initial={{ height: 0 }}
                                        animate={{ height: `${v * 2.5}%` }}
                                        transition={{ delay: i * 0.1, duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                                        className="flex-1 bg-[#23A859]/10 group-hover:bg-[#23A859] transition-all duration-500 rounded-sm cursor-help relative group/bar"
                                    >
                                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-white text-black text-[9px] font-black px-2 py-1 rounded opacity-0 group-hover/bar:opacity-100 transition-opacity whitespace-nowrap">{v} XP</div>
                                    </motion.div>
                                ))}
                            </div>
                            <p className="mt-8 text-[11px] text-gray-600 font-bold uppercase tracking-widest">Acoustic session analysis complete.</p>
                        </div>

                        {/* Tactical Reminders - Reimagined as "Priority Queue" */}
                        <div className="space-y-6">
                            <div className="flex items-center justify-between px-2">
                                <h3 className="text-xl font-black text-white tracking-tight uppercase italic">Priority Queue</h3>
                                <button className="text-[10px] text-[#23A859] hover:text-white uppercase tracking-widest font-black transition-colors">SYNC ALL</button>
                            </div>
                            <div className="space-y-3">
                                {stats.reminders.map((reminder, i) => (
                                    <motion.div
                                        key={i}
                                        whileHover={{ x: 5, backgroundColor: 'rgba(255,255,255,0.02)' }}
                                        className="p-6 bg-[#0a0a0a] border border-white/5 rounded-xl flex items-center gap-6 group cursor-pointer transition-all"
                                    >
                                        <div className="text-xl font-black text-[#23A859] italic opacity-20 group-hover:opacity-100 transition-opacity">0{i + 1}</div>
                                        <p className="text-white font-bold group-hover:text-[#23A859] transition-colors tracking-tight">{reminder}</p>
                                        <FaChevronRight className="ml-auto text-gray-800 group-hover:text-[#23A859] transition-all" />
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Community Feed Preview Section */}
                    <section className="space-y-8">
                        <div className="flex items-center gap-4 px-2">
                            <div className="w-8 h-[1px] bg-[#23A859]" />
                            <h3 className="text-xl font-black text-white tracking-tighter uppercase italic flex items-center gap-3">
                                <FaGlobeAmericas className="text-[#23A859]" /> Global Intelligence
                            </h3>
                        </div>
                        <div className="p-10 rounded-2xl bg-[#0a0a0a] border border-white/5 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-64 h-full bg-gradient-to-l from-[#23A859]/5 to-transparent pointer-events-none" />
                            <div className="flex flex-col md:flex-row items-center justify-between gap-10">
                                <div className="space-y-4 max-w-xl">
                                    <p className="text-lg font-bold text-white leading-relaxed ">"Anyone else finding the new <span className="text-[#23A859]">React 19 Action</span> hooks revolutionary for state reconciliation?"</p>
                                    <div className="flex items-center gap-4 text-[10px] font-black text-gray-600 uppercase tracking-[0.2em]">
                                        <span className="text-white">Alex Johnson</span>
                                        <span className="w-1 h-1 bg-gray-600 rounded-full" />
                                        <span>5m ago</span>
                                        <span className="w-1 h-1 bg-gray-600 rounded-full" />
                                        <span className="text-[#23A859]">12 Signals Detected</span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => window.location.href = '/community'}
                                    className="px-8 py-4 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black text-white hover:bg-[#23A859] hover:text-black hover:border-[#23A859] transition-all uppercase tracking-[0.3em] flex items-center gap-3 active:scale-95"
                                >
                                    OPEN HUB <FaChevronRight />
                                </button>
                            </div>
                        </div>
                    </section>
                </div>

                <div className="lg:col-span-4 space-y-12">
                    {/* Pomodoro Widget */}
                    <div className="rounded-2xl overflow-hidden border border-white/5 bg-[#0a0a0a] shadow-2xl">
                        <FocusMode />
                    </div>

                    {/* Elevated Launch Pad */}
                    <div className="p-10 bg-[#0a0a0a] border border-white/5 rounded-2xl relative overflow-hidden shadow-2xl">
                        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#23A859] to-transparent" />
                        <h3 className="text-xl font-black text-white mb-10 flex items-center gap-4 uppercase tracking-tighter italic">
                            <FaRocket className="text-[#23A859]" /> MISSION CONTROL
                        </h3>

                        <div className="space-y-8">
                            {/* Resume Learning Widget */}
                            <div className="space-y-4">
                                <div className="flex items-center justify-between px-1">
                                    <p className="text-[10px] text-gray-500 font-black uppercase tracking-[0.3em]">PRIORITY OBJECTIVE</p>
                                    <span className="text-[10px] font-black text-[#23A859] bg-[#23A859]/10 px-2 py-0.5 rounded">{quickData.resumeLearning?.progress || 0}%</span>
                                </div>
                                <div className="p-8 bg-white/[0.02] border border-white/5 rounded-xl group hover:border-[#23A859]/30 transition-all">
                                    <h4 className="text-white font-black text-lg mb-6 tracking-tight uppercase italic">{quickData.resumeLearning?.courseName || 'Neural Onboarding'}</h4>
                                    <div className="h-1 bg-white/5 rounded-full overflow-hidden mb-10">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${quickData.resumeLearning?.progress || 10}%` }}
                                            className="h-full bg-[#23A859] shadow-[0_0_15px_rgba(35,168,89,0.8)]"
                                        />
                                    </div>
                                    <button
                                        onClick={() => window.location.href = '/learning'}
                                        className="w-full py-5 bg-[#23A859] text-black rounded-lg text-xs font-black uppercase tracking-widest hover:scale-[1.02] shadow-[0_10px_30px_rgba(35,168,89,0.2)] transition-all flex items-center justify-center gap-3 active:scale-95"
                                    >
                                        <FaPlayCircle className="text-lg" /> RESUME MISSION
                                    </button>
                                </div>
                            </div>

                            {/* Weekly Challenge Widget */}
                            <div className="p-8 rounded-xl bg-[#23A859]/[0.02] border border-[#23A859]/10 flex flex-col gap-6 relative overflow-hidden group">
                                <div className="absolute bottom-0 right-0 w-24 h-24 bg-[#23A859] opacity-[0.03] blur-[40px] rounded-full" />
                                <div className="flex items-center gap-5">
                                    <div className="w-14 h-14 bg-[#23A859]/10 rounded-xl flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">🎯</div>
                                    <div className="flex-1">
                                        <p className="text-[10px] text-gray-600 font-extrabold uppercase tracking-widest mb-1">WEEKLY BOUNTY</p>
                                        <p className="text-sm font-black text-white tracking-tight uppercase italic">{quickData.weeklyChallenge?.title || 'Sync in progress...'}</p>
                                    </div>
                                </div>
                                {quickData.weeklyChallenge && !quickData.weeklyChallenge.completed ? (
                                    <button
                                        onClick={handleChallengeComplete}
                                        className="w-full py-4 bg-white/5 border border-white/10 text-white hover:bg-white hover:text-black hover:border-white rounded-lg text-[10px] font-black uppercase tracking-[0.3em] transition-all active:scale-95"
                                    >
                                        CLAIM +500 XP
                                    </button>
                                ) : (
                                    <div className="text-center py-4 border border-[#23A859]/20 bg-[#23A859]/5 rounded-lg border-dashed">
                                        <p className="text-[10px] text-[#23A859] font-black uppercase tracking-widest">TACTICAL OBJECTIVE SECURED</p>
                                    </div>
                                )}
                            </div>

                            {/* AI Study Tool Quick Link */}
                            <button
                                onClick={() => window.location.href = '/study'}
                                className="w-full p-8 bg-[#23A859]/[0.02] border border-[#23A859]/10 rounded-xl flex items-center gap-6 group hover:bg-[#23A859]/5 transition-all relative overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 w-16 h-16 bg-[#23A859] opacity-5 blur-2xl -mr-8 -mt-8" />
                                <div className="w-12 h-12 bg-[#23A859]/10 rounded-xl flex items-center justify-center text-2xl text-[#23A859] group-hover:scale-110 transition-transform">🧪</div>
                                <div className="text-left">
                                    <p className="text-white font-black text-sm uppercase italic tracking-tight">AI Study Lab</p>
                                    <p className="text-[10px] text-gray-600 font-black uppercase tracking-widest mt-1">Multi-Format Knowledge Lab</p>
                                </div>
                                <FaChevronRight className="ml-auto text-gray-800 group-hover:text-[#23A859] transition-all" />
                            </button>

                            {/* Mock Interview Quick Link */}
                            <button
                                onClick={() => window.location.href = '/interview'}
                                className="w-full p-8 bg-white/[0.02] border border-white/5 rounded-xl flex items-center gap-6 group hover:bg-white/[0.04] transition-all relative"
                            >
                                <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center text-2xl group-hover:bg-[#23A859] group-hover:text-black group-hover:scale-110 transition-all duration-500">🎙️</div>
                                <div className="text-left">
                                    <p className="text-white font-black text-sm uppercase italic tracking-tight">AI Evaluation</p>
                                    <p className="text-[10px] text-gray-600 font-black uppercase tracking-widest mt-1">Live Logic Audit</p>
                                </div>
                                <FaChevronRight className="ml-auto text-gray-800 group-hover:text-white transition-colors" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
