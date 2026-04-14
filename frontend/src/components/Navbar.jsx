import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { FaUserCircle, FaSignOutAlt, FaBell } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';


const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const [showNotifications, setShowNotifications] = useState(false);
    const [notifications, setNotifications] = useState([
        { id: 1, title: 'Badge Unlocked!', message: 'You earned the "Focus Master" badge.', type: 'badge' },
        { id: 2, title: 'AI Revision', message: 'Ready for your Three.js revision?', type: 'revision' }
    ]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav style={{
            position: 'fixed',
            top: 0,
            width: '100%',
            zIndex: 50,
            height: '64px',
            background: 'rgba(0,0,0,0.92)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            borderBottom: '1px solid rgba(255,255,255,0.07)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 1.5rem',
        }}>
            {/* Logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }} onClick={() => navigate('/')}>
                <div style={{ width: '34px', height: '34px', background: '#23A859', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '1rem', color: 'white', borderRadius: '4px', flexShrink: 0 }}>C</div>
                <span style={{ fontWeight: 900, fontSize: '1.05rem', letterSpacing: '-0.03em', color: 'white' }}>
                    Calm<span style={{ color: '#23A859' }}>Learn</span> <span style={{ color: 'rgba(255,255,255,0.35)', fontWeight: 700 }}>Pro</span>
                </span>
            </div>

            {/* Right Controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>

                {/* Notifications */}
                <div style={{ position: 'relative' }}>
                    <button
                        onClick={() => setShowNotifications(!showNotifications)}
                        style={{ position: 'relative', background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', padding: '0.5rem', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', transition: 'color 0.2s' }}
                        onMouseEnter={e => e.currentTarget.style.color = 'white'}
                        onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.5)'}
                    >
                        <FaBell />
                        {notifications.length > 0 && (
                            <span style={{ position: 'absolute', top: '8px', right: '8px', width: '8px', height: '8px', background: '#23A859', borderRadius: '50%', border: '2px solid #000' }} />
                        )}
                    </button>

                    <AnimatePresence>
                        {showNotifications && (
                            <motion.div
                                initial={{ opacity: 0, y: 10, scale: 0.97 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.97 }}
                                style={{ position: 'absolute', right: 0, marginTop: '0.5rem', width: '300px', background: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.6)', zIndex: 200 }}
                            >
                                <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.07)', fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.1em', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase' }}>Notifications</div>
                                <div style={{ maxHeight: '320px', overflowY: 'auto' }}>
                                    {notifications.length === 0 ? (
                                        <div style={{ padding: '2rem', textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: '0.85rem' }}>No new notifications</div>
                                    ) : (
                                        notifications.map(n => (
                                            <div key={n.id} style={{ padding: '0.85rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', gap: '0.75rem', alignItems: 'flex-start', cursor: 'pointer', transition: 'background 0.2s' }}
                                                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                                <div style={{ width: '36px', height: '36px', background: 'rgba(35,168,89,0.1)', border: '1px solid rgba(35,168,89,0.15)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', flexShrink: 0 }}>
                                                    {n.type === 'badge' ? '🏅' : '📚'}
                                                </div>
                                                <div>
                                                    <p style={{ margin: 0, fontSize: '0.82rem', fontWeight: 700, color: 'white' }}>{n.title}</p>
                                                    <p style={{ margin: '0.2rem 0 0', fontSize: '0.75rem', color: 'rgba(255,255,255,0.45)' }}>{n.message}</p>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                                <button style={{ width: '100%', padding: '0.75rem', fontSize: '0.7rem', fontWeight: 700, color: '#23A859', background: 'transparent', border: 'none', cursor: 'pointer', letterSpacing: '0.1em', textTransform: 'uppercase' }}
                                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                    Mark all as read
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Divider */}
                <div style={{ width: '1px', height: '22px', background: 'rgba(255,255,255,0.08)', margin: '0 0.25rem' }} />

                {/* User info */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.35rem 0.75rem', borderRadius: '8px', cursor: 'pointer', transition: 'background 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <FaUserCircle style={{ fontSize: '1.4rem', color: 'rgba(255,255,255,0.4)' }} />
                    <div>
                        <p style={{ margin: 0, fontSize: '0.82rem', fontWeight: 700, color: 'white', lineHeight: 1.2 }}>{user ? user.name || user.username : 'User'}</p>
                        <p style={{ margin: 0, fontSize: '0.62rem', fontWeight: 700, color: '#23A859', letterSpacing: '0.08em', textTransform: 'uppercase', lineHeight: 1.2 }}>Student Elite</p>
                    </div>
                </div>

                {/* Logout */}
                <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={handleLogout}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.45rem 0.9rem', border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '0.72rem', fontWeight: 700, borderRadius: '6px', letterSpacing: '0.08em', textTransform: 'uppercase', transition: 'all 0.2s' }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(35,168,89,0.35)'; e.currentTarget.style.color = 'white'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = 'rgba(255,255,255,0.5)'; }}
                >
                    <FaSignOutAlt style={{ fontSize: '0.8rem' }} />
                    <span className="hidden sm:inline">Exit</span>
                </motion.button>
            </div>
        </nav>
    );
};

export default Navbar;

