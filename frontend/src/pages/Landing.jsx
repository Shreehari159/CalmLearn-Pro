import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowRight, FaBars, FaTimes, FaBrain, FaCode, FaChartBar, FaMedal, FaUsers, FaRocket, FaEnvelope } from 'react-icons/fa';

/* ─── Marquee ticker items ─── */
const TICKER_ITEMS = [
    'ENROLLMENTS OPEN', 'JOIN THE WAITLIST', 'AI-POWERED LEARNING',
    'REAL-WORLD PROJECTS', 'EXPERT MENTORSHIP', 'EARN CERTIFICATES',
    'ENROLLMENTS OPEN', 'JOIN THE WAITLIST', 'AI-POWERED LEARNING',
    'REAL-WORLD PROJECTS', 'EXPERT MENTORSHIP', 'EARN CERTIFICATES',
];

/* ─── Partner logos (text-based) ─── */
const PARTNERS = ['Google', 'Microsoft', 'OpenAI', 'Meta', 'AWS', 'Stripe', 'Vercel', 'GitHub'];

/* ─── Feature / Program cards ─── */
const FEATURES = [
    {
        icon: <FaBrain className="text-2xl" />,
        label: 'AI Mentorship',
        desc: 'Get personalized coaching powered by real-time AI, available 24/7 to guide your learning journey.',
    },
    {
        icon: <FaCode className="text-2xl" />,
        label: 'Project-Based',
        desc: 'Build real-world projects from day one and graduate with a professional portfolio that stands out.',
    },
    {
        icon: <FaChartBar className="text-2xl" />,
        label: 'Deep Analytics',
        desc: 'Track your learning velocity, heatmaps, streaks, and skill progression with advanced dashboards.',
    },
    {
        icon: <FaMedal className="text-2xl" />,
        label: 'Certifications',
        desc: 'Earn industry-recognized certificates and digital badges that verify your expertise to employers.',
    },
    {
        icon: <FaUsers className="text-2xl" />,
        label: 'Community',
        desc: 'Connect with thousands of learners, share ideas, and collaborate on challenges together.',
    },
    {
        icon: <FaRocket className="text-2xl" />,
        label: 'Mock Interviews',
        desc: 'Practice live AI-powered mock interviews to prepare for your dream tech role with confidence.',
    },
];

/* ─── Footer columns ─── */
const FOOTER_LINKS = {
    Programs: ['Dashboard', 'Skill Lab', 'Knowledge Forge', 'Mock Interview'],
    Features: ['AI Coach', 'Analytics', 'Community', 'Certificates'],
    Resources: ['Blog', 'Student Stories', 'Development Principles', 'Careers'],
    'Follow Us': ['Instagram', 'YouTube', 'LinkedIn', 'X (Twitter)', 'TikTok'],
};

/* ═══════════════════════════════════════ */
const Landing = () => {
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [email, setEmail] = useState('');

    const NAV_LINKS = [
        { label: 'About', href: '#about' },
        { label: 'Programs', href: '#features' },
        { label: 'Community', href: '#community' },
        { label: 'Financial Aid', href: '#aid' },
    ];

    return (
        <div style={{ fontFamily: "'Inter', sans-serif" }} className="min-h-screen bg-black text-white overflow-x-hidden">

            {/* ── 1. Marquee Ticker ── */}
            <div className="w-full overflow-hidden bg-black border-b border-white/10" style={{ height: '44px', display: 'flex', alignItems: 'center' }}>
                <div className="marquee-track">
                    {TICKER_ITEMS.map((item, i) => (
                        <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: '1rem', padding: '0 1.5rem', fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.15em', color: 'white', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
                            {item}
                            <span style={{ width: '6px', height: '6px', background: '#23A859', borderRadius: '50%', display: 'inline-block' }} />
                        </span>
                    ))}
                </div>
            </div>

            {/* ── 2. Navbar ── */}
            <nav style={{ position: 'sticky', top: 0, zIndex: 100, background: 'rgba(0,0,0,0.90)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.07)', padding: '0 2rem', height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                {/* Logo */}
                <div onClick={() => navigate('/')} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: '36px', height: '36px', background: '#23A859', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '1.1rem', color: 'white', borderRadius: '4px' }}>C</div>
                    <span style={{ fontWeight: 900, fontSize: '1.15rem', letterSpacing: '-0.03em', color: 'white' }}>Calm<span style={{ color: '#23A859' }}>Learn</span></span>
                </div>

                {/* Desktop Nav Links */}
                <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }} className="hidden md:flex">
                    {NAV_LINKS.map(link => (
                        <a key={link.label} href={link.href} style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.875rem', fontWeight: 500, textDecoration: 'none', transition: 'color 0.2s' }}
                            onMouseEnter={e => e.target.style.color = 'white'}
                            onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.75)'}>
                            {link.label}
                        </a>
                    ))}
                </div>

                {/* Right: Menu + CTA */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <button
                        onClick={() => setMenuOpen(!menuOpen)}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 0.9rem', border: '1px solid rgba(255,255,255,0.2)', background: 'transparent', color: 'white', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, borderRadius: '4px' }}
                        className="hidden md:flex"
                    >
                        {menuOpen ? <FaTimes /> : <FaBars />} Menu
                    </button>
                    <button
                        onClick={() => navigate('/register')}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.2rem', background: '#23A859', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '0.8rem', letterSpacing: '0.03em', borderRadius: '4px', transition: 'background 0.2s' }}
                        onMouseEnter={e => e.currentTarget.style.background = '#1d9450'}
                        onMouseLeave={e => e.currentTarget.style.background = '#23A859'}
                    >
                        Get Started <FaArrowRight style={{ fontSize: '0.7rem' }} />
                    </button>
                    {/* Mobile hamburger */}
                    <button onClick={() => setMenuOpen(!menuOpen)} style={{ display: 'flex', background: 'none', border: 'none', color: 'white', fontSize: '1.2rem', cursor: 'pointer' }} className="md:hidden">
                        {menuOpen ? <FaTimes /> : <FaBars />}
                    </button>
                </div>
            </nav>

            {/* Mobile menu dropdown */}
            {menuOpen && (
                <div style={{ background: '#0a0a0a', borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '1rem 2rem', display: 'flex', flexDirection: 'column', gap: '1rem', position: 'sticky', top: '64px', zIndex: 99 }}>
                    {NAV_LINKS.map(link => (
                        <a key={link.label} href={link.href} onClick={() => setMenuOpen(false)} style={{ color: 'rgba(255,255,255,0.8)', textDecoration: 'none', fontWeight: 600, fontSize: '0.95rem' }}>{link.label}</a>
                    ))}
                    <a href="/login" onClick={() => navigate('/login')} style={{ color: '#23A859', fontWeight: 700, textDecoration: 'none' }}>Log In →</a>
                </div>
            )}

            {/* ── 3. Hero Section ── */}
            <section style={{ minHeight: '92vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '5rem 2rem', background: 'linear-gradient(180deg, #000 0%, #050505 60%, #0a0a0a 100%)', position: 'relative', overflow: 'hidden' }}>
                {/* Bg glow orbs */}
                <div style={{ position: 'absolute', top: '-10%', left: '50%', transform: 'translateX(-50%)', width: '600px', height: '400px', background: 'radial-gradient(ellipse, rgba(35,168,89,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />
                <div style={{ position: 'absolute', bottom: '0', left: '-10%', width: '500px', height: '300px', background: 'radial-gradient(ellipse, rgba(35,168,89,0.07) 0%, transparent 70%)', pointerEvents: 'none' }} />

                <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }} style={{ position: 'relative', zIndex: 1, maxWidth: '900px', margin: '0 auto' }}>
                    {/* Pill label */}
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 1rem', border: '1px solid rgba(35,168,89,0.4)', borderRadius: '100px', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.12em', color: '#23A859', textTransform: 'uppercase', marginBottom: '2.5rem', background: 'rgba(35,168,89,0.06)' }}>
                        <span style={{ width: '6px', height: '6px', background: '#23A859', borderRadius: '50%', animation: 'pulse 2s infinite' }} />
                        The Premier AI-Powered Learning Platform
                    </div>

                    {/* H1 */}
                    <h1 style={{ fontSize: 'clamp(3rem, 8vw, 7rem)', fontWeight: 900, lineHeight: 0.93, letterSpacing: '-0.04em', color: 'white', margin: '0 0 1.8rem', textTransform: 'uppercase' }}>
                        LEARN<br />
                        <span style={{ color: '#23A859' }}>WITHOUT</span><br />
                        LIMITS
                    </h1>

                    {/* Subtext */}
                    <p style={{ fontSize: 'clamp(1rem, 2vw, 1.2rem)', color: 'rgba(255,255,255,0.55)', maxWidth: '560px', margin: '0 auto 3rem', lineHeight: 1.65, fontWeight: 400 }}>
                        Master high-demand skills with AI-powered coaching, real-world projects, and deep analytics — all in one platform built for ambitious learners.
                    </p>

                    {/* CTAs */}
                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <motion.button
                            whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.97 }}
                            onClick={() => navigate('/register')}
                            style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '1rem 2rem', background: '#23A859', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 800, fontSize: '0.85rem', letterSpacing: '0.06em', textTransform: 'uppercase', borderRadius: '6px', boxShadow: '0 8px 30px rgba(35,168,89,0.35)' }}
                        >
                            Join Now <FaArrowRight style={{ fontSize: '0.8rem' }} />
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.97 }}
                            onClick={() => navigate('/login')}
                            style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '1rem 2rem', background: 'transparent', color: 'white', border: '1px solid rgba(255,255,255,0.2)', cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem', letterSpacing: '0.06em', textTransform: 'uppercase', borderRadius: '6px' }}
                        >
                            Log In
                        </motion.button>
                    </div>
                </motion.div>

                {/* Cohort badge */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
                    style={{ marginTop: '4rem', display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem 1.5rem', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '100px', background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(10px)' }}>
                    <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>2026–27 Cohort</span>
                    <div style={{ width: '1px', height: '16px', background: 'rgba(255,255,255,0.15)' }} />
                    <button onClick={() => navigate('/register')} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: '#23A859', color: 'white', border: 'none', padding: '0.4rem 0.9rem', borderRadius: '100px', fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer' }}>
                        Join the Waitlist <FaArrowRight style={{ fontSize: '0.6rem' }} />
                    </button>
                </motion.div>
            </section>

            {/* ── 4. Partner Logos Strip ── */}
            <section id="about" style={{ background: '#f5f5f5', padding: '3rem 2rem', overflow: 'hidden' }}>
                <p style={{ textAlign: 'center', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.15em', color: 'rgba(0,0,0,0.4)', textTransform: 'uppercase', marginBottom: '2rem' }}>
                    Trusted by students working at
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '2.5rem 4rem', alignItems: 'center' }}>
                    {PARTNERS.map((p) => (
                        <span key={p} style={{ fontWeight: 800, fontSize: 'clamp(1.1rem, 2.5vw, 1.6rem)', color: 'rgba(0,0,0,0.45)', letterSpacing: '-0.02em', userSelect: 'none' }}>{p}</span>
                    ))}
                </div>
            </section>

            {/* ── 5. Feature / Program Cards ── */}
            <section id="features" style={{ background: '#000', padding: '6rem 2rem' }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '4rem' }}>
                        <p style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.15em', color: '#23A859', textTransform: 'uppercase' }}>What We Offer</p>
                        <h2 style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)', fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 1, color: 'white', margin: 0, textTransform: 'uppercase' }}>
                            A Platform Built<br /><span style={{ color: 'rgba(255,255,255,0.35)' }}>For Real Results</span>
                        </h2>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5px', background: 'rgba(255,255,255,0.08)', overflow: 'hidden', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)' }}>
                        {FEATURES.map((f, i) => (
                            <motion.div
                                key={i}
                                whileHover={{ background: 'rgba(35,168,89,0.05)' }}
                                style={{ padding: '2.5rem', background: '#000', display: 'flex', flexDirection: 'column', gap: '1rem', cursor: 'default', transition: 'background 0.3s' }}
                            >
                                <div style={{ width: '48px', height: '48px', background: 'rgba(35,168,89,0.1)', border: '1px solid rgba(35,168,89,0.2)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#23A859' }}>
                                    {f.icon}
                                </div>
                                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'white', margin: 0, letterSpacing: '-0.02em' }}>{f.label}</h3>
                                <p style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.65, margin: 0 }}>{f.desc}</p>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', fontWeight: 700, color: '#23A859', marginTop: '0.5rem' }}>
                                    Learn More <FaArrowRight style={{ fontSize: '0.65rem' }} />
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── 6. Stats / Social Proof ── */}
            <section style={{ background: '#0a0a0a', padding: '5rem 2rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '3rem', textAlign: 'center' }}>
                    {[
                        { stat: '10,000+', label: 'Active Learners' },
                        { stat: '95%', label: 'Completion Rate' },
                        { stat: '200+', label: 'Courses Available' },
                        { stat: '#1', label: 'Ranked AI Platform' },
                    ].map(({ stat, label }) => (
                        <div key={label}>
                            <p style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', fontWeight: 900, color: 'white', margin: '0 0 0.5rem', letterSpacing: '-0.04em', lineHeight: 1 }}>{stat}</p>
                            <p style={{ fontSize: '0.8rem', fontWeight: 600, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{label}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* ── 7. CTA Banner ── */}
            <section id="community" style={{ background: '#000', padding: '7rem 2rem', textAlign: 'center', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ maxWidth: '700px', margin: '0 auto' }}>
                    <h2 style={{ fontSize: 'clamp(2rem, 5vw, 4rem)', fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 1, color: 'white', margin: '0 0 1.5rem', textTransform: 'uppercase' }}>
                        Ready to Start<br /><span style={{ color: '#23A859' }}>Your Journey?</span>
                    </h2>
                    <p style={{ fontSize: '1.05rem', color: 'rgba(255,255,255,0.5)', marginBottom: '2.5rem', lineHeight: 1.6 }}>
                        Join thousands of ambitious learners who are building real skills and landing their dream roles.
                    </p>
                    <motion.button
                        whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                        onClick={() => navigate('/register')}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', padding: '1.1rem 2.4rem', background: '#23A859', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 800, fontSize: '0.9rem', letterSpacing: '0.06em', textTransform: 'uppercase', borderRadius: '6px', boxShadow: '0 12px 40px rgba(35,168,89,0.35)' }}
                    >
                        Get Started Free <FaArrowRight />
                    </motion.button>
                </div>
            </section>

            {/* ── 8. Footer ── */}
            <footer style={{ background: '#0a0a0a', borderTop: '1px solid rgba(255,255,255,0.07)', padding: '5rem 3rem 2rem' }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr', gap: '3rem', marginBottom: '4rem' }} className="footer-grid">
                        {/* Newsletter */}
                        <div style={{ gridColumn: '1 / 2' }}>
                            <p style={{ fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.15em', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: '1rem' }}>STAY UPDATED</p>
                            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'white', lineHeight: 1.3, marginBottom: '1.5rem' }}>
                                Get notified about events, opportunities, and announcements.
                            </h3>
                            <div style={{ display: 'flex', gap: '0', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '4px', overflow: 'hidden' }}>
                                <input
                                    type="email"
                                    placeholder="E-mail"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    style={{ flex: 1, padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.05)', border: 'none', color: 'white', fontSize: '0.85rem', outline: 'none' }}
                                />
                                <button style={{ padding: '0.75rem 1rem', background: '#23A859', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                    Submit <FaArrowRight style={{ fontSize: '0.65rem' }} />
                                </button>
                            </div>
                        </div>

                        {/* Link columns */}
                        {Object.entries(FOOTER_LINKS).map(([col, links]) => (
                            <div key={col}>
                                <p style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.1em', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', marginBottom: '1.2rem' }}>{col}</p>
                                <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                                    {links.map(l => (
                                        <li key={l} style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.65)', cursor: 'pointer', transition: 'color 0.2s' }}
                                            onMouseEnter={e => e.target.style.color = 'white'}
                                            onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.65)'}
                                        >{l}</li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>

                    {/* Big logo */}
                    <div style={{ marginBottom: '2rem' }}>
                        <span style={{ fontSize: 'clamp(4rem, 10vw, 9rem)', fontWeight: 900, letterSpacing: '-0.06em', color: 'rgba(255,255,255,0.08)', lineHeight: 1, userSelect: 'none' }}>CalmLearn</span>
                    </div>

                    {/* Bottom bar */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.07)', paddingTop: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                        <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.35)', margin: 0 }}>All rights reserved ©{new Date().getFullYear()} CalmLearn Pro</p>
                        <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.35)', margin: 0 }}>Premium AI Learning Platform</p>
                    </div>
                </div>
            </footer>

            {/* Footer responsive grid fix */}
            <style>{`@media(max-width:900px){.footer-grid{grid-template-columns:1fr 1fr!important;}.footer-grid>:first-child{grid-column:1/-1;}}`}</style>
        </div>
    );
};

export default Landing;
