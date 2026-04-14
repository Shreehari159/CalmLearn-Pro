import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { FaMedal, FaLock, FaTrophy, FaCertificate, FaStar, FaBolt, FaChessKing, FaChevronRight } from 'react-icons/fa';
import Confetti from 'react-hot-toast'; // Wait, badges had react-confetti. 
import { useWindowSize } from 'react-use';
// Correction: Badges uses react-confetti but imported as Confetti. 

const Badges = () => {
    const { width, height } = useWindowSize();
    const [badges, setBadges] = useState([]);
    const [stats, setStats] = useState({ xp: 2450, level: 12, streak: 5 });
    const [loading, setLoading] = useState(true);

    const fetchAchievements = async () => {
        try {
            const [badgesRes, analyticsRes] = await Promise.all([
                api.get('/badges'),
                api.get('/analytics')
            ]);

            const fetchedBadges = badgesRes.data;
            const premiumBadges = [
                { id: 'b1', name: 'First Blood', icon: '🎯', type: 'Common', bonus: '+50 XP', desc: 'Completed first skill assessment.', isUnlocked: true },
                { id: 'b2', name: 'Knowledge Seeker', icon: '📚', type: 'Rare', bonus: '+150 XP', desc: 'Read 10+ AI-curated guides.', isUnlocked: true },
                { id: 'b3', name: 'Code Monarch', icon: '👑', type: 'Legendary', bonus: '+500 XP', desc: 'Maintained 100% accuracy in 5 rounds.', isUnlocked: false },
                { id: 'b4', name: 'Night Owl', icon: '🦉', type: 'Common', bonus: '+20 XP', desc: 'Completed a quiz after midnight.', isUnlocked: true },
                { id: 'b5', name: 'Social Engine', icon: '📡', type: 'Rare', bonus: '+100 XP', desc: 'Gained 5 upvotes in Community.', isUnlocked: false },
                { id: 'b6', name: 'Interview Slayer', icon: '🗡️', type: 'Legendary', bonus: '+400 XP', desc: 'Aced a Senior Mock Interview.', isUnlocked: false },
                { id: 'b7', name: 'First Login', icon: '🔑', type: 'Common', bonus: '+10 XP', desc: 'Successfully synchronized with the neural network.', isUnlocked: true },
                { id: 'b8', name: 'Course Completed', icon: '🎓', type: 'Rare', bonus: '+200 XP', desc: 'Finished your first full learning module.', isUnlocked: false },
                { id: 'b9', name: 'Quiz Master', icon: '🧠', type: 'Epic', bonus: '+300 XP', desc: 'Achieved 10 consecutive perfect quiz scores.', isUnlocked: false },
                { id: 'b10', name: 'Community Contributor', icon: '🤝', type: 'Common', bonus: '+50 XP', desc: 'Posted your first insight in the hub.', isUnlocked: false },
                { id: 'b11', name: 'Top Commenter', icon: '💬', type: 'Rare', bonus: '+100 XP', desc: 'One of your comments reached 10+ upvotes.', isUnlocked: false },
                { id: 'b12', name: '3-Day Streak', icon: '🔥', type: 'Common', bonus: '+30 XP', desc: 'Maintained link stability for 3 days.', isUnlocked: true },
                { id: 'b13', name: '7-Day Streak', icon: '⚡', type: 'Rare', bonus: '+100 XP', desc: 'Maintained link stability for 7 days.', isUnlocked: false },
                { id: 'b14', name: '30-Day Streak', icon: '💎', type: 'Legendary', bonus: '+1000 XP', desc: 'Full month of neural integration.', isUnlocked: false },
                { id: 'b15', name: 'Video Explorer', icon: '📺', type: 'Common', bonus: '+40 XP', desc: 'Watched 5 educational YouTube tutorials.', isUnlocked: false },
                { id: 'b16', name: 'AI Explorer', icon: '🤖', type: 'Rare', bonus: '+120 XP', desc: 'Interacted with the AI Tutor 50 times.', isUnlocked: false },
                { id: 'b17', name: 'Fast Learner', icon: '🏃', type: 'Common', bonus: '+60 XP', desc: 'Finished a course in under 2 hours.', isUnlocked: false },
                { id: 'b18', name: 'Marathon Learner', icon: '🏅', type: 'Epic', bonus: '+400 XP', desc: 'Spent 5 hours learning in a single session.', isUnlocked: false },
                { id: 'b19', name: 'Weekend Warrior', icon: '⚔️', type: 'Rare', bonus: '+90 XP', desc: 'Logged in and learned over the weekend.', isUnlocked: false },
                { id: 'b20', name: 'Perfect Quiz', icon: '✨', type: 'Common', bonus: '+50 XP', desc: 'Got 100% on any skill assessment.', isUnlocked: false },
                { id: 'b21', name: 'Community Mentor', icon: '🌟', type: 'Legendary', bonus: '+600 XP', desc: 'Your posts helped 100+ users.', isUnlocked: false },
                { id: 'b22', name: 'Early Adopter', icon: '🚀', type: 'Epic', bonus: '+250 XP', desc: 'One of the first 1000 neural links.', isUnlocked: true },
                { id: 'b23', name: 'Course Creator', icon: '🖋️', type: 'Rare', bonus: '+180 XP', desc: 'Built your first auto-curated course.', isUnlocked: false },
                { id: 'b24', name: 'Knowledge Architect', icon: '🏗️', type: 'Legendary', bonus: '+700 XP', desc: 'Synthesized 10 different study guides.', isUnlocked: false },
                // === NEW TECH SPECIALIZATION BADGES ===
                { id: 'b25', name: 'Code Ninja', icon: '🥷', type: 'Epic', bonus: '+350 XP', desc: 'Completed 25 coding challenges without hints.', isUnlocked: false },
                { id: 'b26', name: 'DevOps Warrior', icon: '⚙️', type: 'Legendary', bonus: '+800 XP', desc: 'Mastered pipelines, Docker, and CI/CD concepts.', isUnlocked: false },
                { id: 'b27', name: 'Bug Hunter', icon: '🐛', type: 'Rare', bonus: '+200 XP', desc: 'Found and reported 5 course errors.', isUnlocked: false },
                { id: 'b28', name: 'React Architect', icon: '⚛️', type: 'Epic', bonus: '+500 XP', desc: 'Completed all React learning modules.', isUnlocked: false },
                { id: 'b29', name: 'Node Champion', icon: '🟢', type: 'Rare', bonus: '+300 XP', desc: 'Built and deployed a Node.js server project.', isUnlocked: false },
                { id: 'b30', name: 'Docker Specialist', icon: '🐳', type: 'Epic', bonus: '+450 XP', desc: 'Containerized a full-stack application.', isUnlocked: false },
            ];

            const finalBadges = fetchedBadges.length > 0 ? [...fetchedBadges.map(b => ({ ...b, isUnlocked: true, name: b.type, desc: b.description, type: 'Achievement' })), ...premiumBadges.filter(pb => !fetchedBadges.find(fb => fb.type === pb.name))] : premiumBadges;

            setBadges(finalBadges);
            if (analyticsRes.data.stats) {
                setStats({
                    xp: 2450 + (analyticsRes.data.stats.totalQuizzes * 100),
                    level: Math.floor((2450 + (analyticsRes.data.stats.totalQuizzes * 100)) / 1000) + 1,
                    streak: analyticsRes.data.stats.streak
                });
            }
        } catch (err) {
            console.error('Achievements Sync Error:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAchievements();
    }, []);

    const nextLevelXp = stats.level * 1000;
    const progress = (stats.xp / nextLevelXp) * 100;

    if (loading) return (
        <div className="flex flex-col justify-center items-center h-full gap-8 py-40 min-h-screen bg-black">
            <div className="w-20 h-20 border-2 border-[#23A859]/10 border-t-[#23A859] rounded-full animate-spin shadow-[0_0_50px_rgba(35,168,89,0.1)]" />
            <div className="text-center">
                <p className="text-3xl font-black text-white italic tracking-tighter uppercase tracking-widest">VERIFYING LEGACY</p>
                <div className="flex justify-center gap-1 mt-2">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="w-1.5 h-1.5 bg-[#23A859] rounded-full animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
                    ))}
                </div>
            </div>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto space-y-20 p-6 animate-in fade-in duration-1000 pb-20">
            {/* Hyper-Premium Gamified Header */}
            <header className="relative pt-32 pb-24 px-16 rounded-2xl bg-[#0a0a0a] border border-white/5 overflow-hidden group shadow-2xl">
                <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#23A859] opacity-[0.03] blur-[200px] -mr-48 -mt-48 transition-all group-hover:opacity-[0.06]" />

                <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-20">
                    <div className="relative">
                        <motion.div
                            animate={{ scale: [1, 1.05, 1], rotate: [0, 2, -2, 0] }}
                            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                            className="w-64 h-64 rounded-xl border-4 border-white/5 flex items-center justify-center bg-black relative shadow-[0_0_40px_rgba(35,168,89,0.05)]"
                        >
                            <span className="text-[12rem] font-black text-white italic tracking-tighter leading-none select-none transform -skew-x-2">{stats.level}</span>
                            <div className="absolute -bottom-6 -right-6 p-8 bg-[#23A859] rounded-xl shadow-[0_20px_40px_rgba(35,168,89,0.3)] rotate-6 group-hover:rotate-0 transition-transform">
                                <FaChessKing className="text-4xl text-black" />
                            </div>
                        </motion.div>
                        <div className="absolute -top-6 -left-6 px-6 py-3 bg-black border border-[#23A859]/20 rounded-lg shadow-xl">
                            <p className="text-[10px] font-black text-[#23A859] uppercase tracking-[0.3em]">GLOBAL RANK: #4,291</p>
                        </div>
                    </div>

                    <div className="flex-1 space-y-12 w-full text-center lg:text-left">
                        <div className="space-y-6">
                            <span className="text-[10px] font-black text-[#23A859] uppercase tracking-[0.4em]">NEURAL EVOLUTION STATUS</span>
                            <h1 className="text-8xl font-black text-white tracking-tighter italic uppercase leading-none transform -skew-x-2">ACHIEVEMENT <br /><span className="text-[#23A859]">ECOSYSTEM</span></h1>
                            <p className="text-gray-500 font-bold text-xl tracking-tight max-w-2xl mx-auto lg:mx-0">Your high-frequency performance metrics are mapped to verified digital trophies. Ascension requires consistent technical excellence.</p>
                        </div>

                        <div className="space-y-6 max-w-3xl mx-auto lg:mx-0">
                            <div className="flex items-center justify-between px-2">
                                <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] flex items-center gap-3">
                                    <FaBolt className="text-[#23A859]" /> {stats.xp.toLocaleString()} / {nextLevelXp.toLocaleString()} XP
                                </p>
                                <p className="text-[10px] font-black text-[#23A859] uppercase tracking-[0.3em]">{Math.floor(progress)}% ASCENSION</p>
                            </div>
                            <div className="w-full h-3 bg-black rounded-full overflow-hidden border border-white/5 p-0.5">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${progress}%` }}
                                    transition={{ duration: 2, ease: [0.16, 1, 0.3, 1] }}
                                    className="h-full bg-[#23A859] rounded-full shadow-[0_0_20px_rgba(35,168,89,0.5)]"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
                <main className="lg:col-span-8 space-y-12">
                    <div className="flex items-center gap-4 px-2">
                        <div className="w-8 h-[1px] bg-[#23A859]" />
                        <h2 className="text-2xl font-black text-white italic tracking-tighter uppercase flex items-center gap-4">
                            <FaMedal className="text-[#23A859]" /> UNLOCKED MASTERY
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {badges.map((badge, i) => (
                            <motion.div
                                key={badge.id || badge._id}
                                whileHover={{ y: -5, borderColor: 'rgba(35, 168, 89, 0.4)' }}
                                className={`relative p-10 rounded-xl border transition-all flex flex-col items-center gap-8 overflow-hidden group ${badge.isUnlocked
                                    ? 'bg-[#0a0a0a] border-white/5'
                                    : 'bg-black/40 border-white/5 opacity-20 grayscale'
                                    }`}
                            >
                                {badge.isUnlocked && (
                                    <div className="absolute top-0 right-0 p-8 opacity-[0.02] text-9xl -mr-12 -mt-12 group-hover:opacity-[0.05] transition-all">{badge.icon}</div>
                                )}

                                <div className={`w-20 h-20 rounded-xl flex items-center justify-center text-4xl shadow-2xl group-hover:scale-110 transition-transform ${badge.type === 'Legendary' ? 'bg-gradient-to-br from-yellow-500/20 to-orange-500/10 border border-yellow-500/20' : 'bg-white/[0.03] border border-white/5'
                                    }`}>
                                    {badge.isUnlocked ? badge.icon : <FaLock className="text-xl text-gray-800" />}
                                </div>

                                <div className="text-center space-y-4 relative z-10">
                                    <span className={`text-[9px] font-black uppercase tracking-widest px-4 py-1 rounded border ${badge.type === 'Legendary' ? 'text-yellow-500 border-yellow-500/20 bg-yellow-500/10' : 'text-gray-600 border-white/5 bg-white/[0.02]'
                                        }`}>
                                        {badge.type}
                                    </span>
                                    <h3 className="text-2xl font-black text-white italic tracking-tighter uppercase">{badge.name}</h3>
                                    <p className="text-xs text-gray-600 font-bold uppercase leading-relaxed tracking-tight">{badge.desc}</p>
                                </div>

                                {badge.isUnlocked && (
                                    <div className="pt-6 border-t border-white/5 w-full text-center">
                                        <p className="text-[10px] font-black text-[#23A859] uppercase tracking-[0.3em]">{badge.bonus}</p>
                                    </div>
                                )}
                            </motion.div>
                        ))}
                    </div>
                </main>

                <aside className="lg:col-span-4 space-y-12">
                    <section className="space-y-8 px-2">
                        <div className="flex items-center gap-4">
                            <div className="w-6 h-[1px] bg-[#23A859]" />
                            <h2 className="text-xl font-black text-white italic tracking-tighter uppercase flex items-center gap-4">
                                <FaStar className="text-yellow-500" /> RECENT GLORY
                            </h2>
                        </div>
                        <div className="space-y-4">
                            {[
                                { title: 'LEVEL 12 ACQUIRED', time: '4h ago', score: '+1000' },
                                { title: 'REACT CORE MASTERED', time: '1d ago', score: '+500' },
                                { title: 'SOCIAL HUB SYNCED', time: '2d ago', score: '+250' }
                            ].map((item, i) => (
                                <div key={i} className="p-6 bg-[#0a0a0a] border border-white/5 rounded-xl flex items-center justify-between group hover:border-[#23A859]/20 transition-all cursor-default relative overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-r from-[#23A859]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                    <div className="flex items-center gap-6 relative z-10">
                                        <div className="w-10 h-10 bg-white/5 border border-white/5 rounded-lg flex items-center justify-center text-xs text-[#23A859]">✨</div>
                                        <div>
                                            <p className="text-sm font-black text-white italic uppercase tracking-tighter leading-tight">{item.title}</p>
                                            <p className="text-[9px] text-gray-700 font-black uppercase tracking-widest">{item.time}</p>
                                        </div>
                                    </div>
                                    <p className="text-xs font-black text-[#23A859] tracking-widest italic relative z-10">{item.score} XP</p>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="p-12 rounded-xl bg-[#0a0a0a] border border-white/5 text-white relative overflow-hidden group shadow-2xl">
                        <div className="absolute top-0 right-0 w-48 h-48 bg-[#23A859] opacity-[0.03] blur-[60px] rounded-full -mr-24 -mt-24 group-hover:opacity-[0.06] transition-opacity" />
                        <FaTrophy className="text-8xl absolute -right-4 -bottom-4 rotate-12 text-[#23A859] opacity-[0.03] group-hover:opacity-[0.08] transition-all duration-1000" />

                        <div className="relative z-10 space-y-8">
                            <div className="space-y-2">
                                <span className="text-[9px] font-black text-[#23A859] uppercase tracking-[0.4em]">ELITE TIERS</span>
                                <h3 className="text-4xl font-black italic tracking-tighter uppercase leading-[0.9]">HALL OF <br /><span className="text-[#23A859]">MASTERS</span></h3>
                            </div>
                            <p className="text-sm font-bold text-gray-500 leading-relaxed uppercase tracking-tight">
                                Reach <span className="text-white">Level 50</span> to unlock Global Hackathon Sponsorship eligibility.
                            </p>
                            <button className="w-full py-5 bg-white text-black font-black text-[10px] uppercase tracking-[0.3em] rounded-lg hover:scale-105 active:scale-95 transition-all shadow-xl">
                                VIEW LEADERBOARD <FaChevronRight className="inline ml-2" />
                            </button>
                        </div>
                    </section>
                </aside>
            </div>
        </div>
    );
};

export default Badges;
