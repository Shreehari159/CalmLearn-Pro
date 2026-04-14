import React from 'react';

const Footer = () => {
    return (
        <footer style={{ background: '#0a0a0a', borderTop: '1px solid rgba(255,255,255,0.07)', padding: '1.5rem 2rem', textAlign: 'center' }}>
            <p style={{ margin: 0, fontSize: '0.8rem', color: 'rgba(255,255,255,0.3)', fontWeight: 500 }}>
                © {new Date().getFullYear()} CalmLearn Pro. All rights reserved.
            </p>
        </footer>
    );
};

export default Footer;

