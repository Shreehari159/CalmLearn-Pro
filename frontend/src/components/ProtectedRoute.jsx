import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
    const { isAuthenticated, loading } = useContext(AuthContext);

    if (loading) return (
        <div className="flex flex-col justify-center items-center h-screen bg-black gap-8">
            <div className="w-16 h-16 border-2 border-[#23A859]/10 border-t-[#23A859] rounded-full animate-spin shadow-[0_0_40px_rgba(35,168,89,0.1)]" />
            <div className="text-center">
                <p className="text-xl font-black text-white italic tracking-tighter uppercase mb-2">NEURAL SYNC</p>
                <div className="flex justify-center gap-1">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="w-1 h-1 bg-[#23A859] rounded-full animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
                    ))}
                </div>
            </div>
        </div>
    );

    return isAuthenticated ? children : <Navigate to="/login" />;
};


export default ProtectedRoute;
