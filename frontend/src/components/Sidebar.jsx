import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaHome, FaBrain, FaChartLine, FaMedal, FaUsers, FaCertificate, FaMicrophone, FaBookOpen, FaCrown, FaPlayCircle, FaLayerGroup } from 'react-icons/fa';
import { AuthContext } from '../context/AuthContext';
import { useContext } from 'react';


const Sidebar = () => {
    const location = useLocation();
    const { user } = useContext(AuthContext);

    const links = [
        { path: '/dashboard', name: 'Dashboard', icon: <FaHome /> },
        { path: '/community', name: 'Community', icon: <FaUsers /> },
        { path: '/quiz', name: 'Skill Lab', icon: <FaBrain /> },
        { path: '/ai-study-lab', name: 'AI Study Lab', icon: <FaLayerGroup /> },
        { path: '/courses', name: 'Course Hub', icon: <FaPlayCircle /> },
        { path: '/interview', name: 'Mock Interview', icon: <FaMicrophone /> },
        { path: '/analytics', name: 'Analytics', icon: <FaChartLine /> },
        { path: '/badges', name: 'Achievements', icon: <FaMedal /> },
        { path: '/certificates', name: 'Credentials', icon: <FaCertificate /> },
        { path: '/membership', name: 'Membership', icon: <FaCrown /> },
    ];

    return (
        <div style={{
            width: '210px',
            background: '#0a0a0a',
            height: '100vh',
            position: 'fixed',
            left: 0,
            top: 0,
            paddingTop: '80px',
            display: 'flex',
            flexDirection: 'column',
            borderRight: '1px solid rgba(255,255,255,0.06)',
            zIndex: 40,
        }} className="hidden md:flex">

            {/* Section label */}
            <div style={{ padding: '0 1.25rem 0.75rem', marginBottom: '0.25rem' }}>
                <p style={{ fontSize: '0.6rem', fontWeight: 800, letterSpacing: '0.18em', color: 'rgba(255,255,255,0.25)', textTransform: 'uppercase' }}>Navigation</p>
            </div>

            {/* Nav links */}
            <ul style={{ listStyle: 'none', margin: 0, padding: '0 0.75rem', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {links.map((link) => {
                    const isActive = location.pathname === link.path;
                    return (
                        <li key={link.path}>
                            <Link
                                to={link.path}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.75rem',
                                    padding: '0.65rem 0.85rem',
                                    borderRadius: '6px',
                                    textDecoration: 'none',
                                    fontSize: '0.82rem',
                                    fontWeight: isActive ? 700 : 500,
                                    color: isActive ? '#23A859' : 'rgba(255,255,255,0.5)',
                                    background: isActive ? 'rgba(35,168,89,0.08)' : 'transparent',
                                    border: isActive ? '1px solid rgba(35,168,89,0.15)' : '1px solid transparent',
                                    transition: 'all 0.15s ease',
                                }}
                                onMouseEnter={e => {
                                    if (!isActive) {
                                        e.currentTarget.style.color = 'white';
                                        e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                                    }
                                }}
                                onMouseLeave={e => {
                                    if (!isActive) {
                                        e.currentTarget.style.color = 'rgba(255,255,255,0.5)';
                                        e.currentTarget.style.background = 'transparent';
                                    }
                                }}
                            >
                                <span style={{ fontSize: '0.9rem', flexShrink: 0 }}>{link.icon}</span>
                                <span>{link.name}</span>
                            </Link>
                        </li>
                    );
                })}
            </ul>

            {/* Bottom Tier Status */}
            <div style={{ marginTop: 'auto', padding: '0 0.75rem 1.5rem' }}>
                <Link to="/membership" style={{ textDecoration: 'none' }}>
                    <div style={{ padding: '0.85rem 1rem', background: 'rgba(35,168,89,0.08)', border: '1px solid rgba(35,168,89,0.15)', borderRadius: '8px', cursor: 'pointer', transition: 'background 0.2s' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(35,168,89,0.12)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'rgba(35,168,89,0.08)'}>
                        <p style={{ margin: 0, fontSize: '0.78rem', fontWeight: 800, color: '#23A859' }}>{user?.membershipTier || 'Normal'} Plan</p>
                        <p style={{ margin: '0.2rem 0 0', fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', lineHeight: 1.4 }}>Mission Status: {user?.membershipTier === 'Elite' ? 'Maximum Authority' : 'Calibration Required'}</p>
                    </div>
                </Link>
            </div>
        </div>
    );
};

export default Sidebar;

