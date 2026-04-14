import React, { useState, useEffect } from 'react';
import { Bar, Line, Radar } from 'react-chartjs-2';
import api from '../services/api';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    RadialLinearScale,
    Filler
} from 'chart.js';
import GlassCard from '../components/GlassCard';
import { motion } from 'framer-motion';
import { FaChartArea, FaBrain, FaFire, FaClock, FaChevronRight } from 'react-icons/fa';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    RadialLinearScale,
    Filler,
    Title,
    Tooltip,
    Legend
);

const Analytics = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchAnalytics = async () => {
        try {
            const res = await api.get('/analytics');
            setData(res.data);
        } catch (err) {
            console.error('Analytics Sync Error:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAnalytics();
    }, []);

    if (loading) return (
        <div className="flex flex-col justify-center items-center h-full gap-8 py-40 min-h-screen bg-black">
            <div className="w-20 h-20 border-2 border-[#23A859]/10 border-t-[#23A859] rounded-full animate-spin shadow-[0_0_50px_rgba(35,168,89,0.1)]" />
            <div className="text-center">
                <p className="text-3xl font-black text-white italic tracking-tighter uppercase">QUANTIFYING PERFORMANCE</p>
                <div className="flex justify-center gap-1 mt-2">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="w-1.5 h-1.5 bg-[#23A859] rounded-full animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
                    ))}
                </div>
            </div>
        </div>
    );

    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            },
            tooltip: {
                backgroundColor: '#111',
                titleColor: '#23A859',
                bodyColor: '#fff',
                borderColor: '#23A859',
                borderWidth: 1,
                padding: 12,
                boxPadding: 4,
                usePointStyle: true,
                titleFont: { family: 'Inter', weight: '900', size: 12 },
                bodyFont: { family: 'Inter', weight: '500', size: 11 }
            }
        },
        scales: {
            y: {
                grid: { color: 'rgba(255,255,255,0.03)', drawBorder: false },
                ticks: { color: 'rgba(255,255,255,0.3)', font: { family: 'Inter', weight: '700', size: 10 } }
            },
            x: {
                grid: { display: false },
                ticks: { color: 'rgba(255,255,255,0.3)', font: { family: 'Inter', weight: '700', size: 10 } }
            }
        }
    };

    const lineData = {
        labels: data?.line?.labels || [],
        datasets: [{
            label: 'Study Hours',
            data: data?.line?.data || [],
            borderColor: '#23A859',
            backgroundColor: 'rgba(35, 168, 89, 0.05)',
            fill: true,
            tension: 0.1,
            borderWidth: 3,
            pointRadius: 0,
            pointHoverRadius: 8,
            pointHoverBackgroundColor: '#23A859',
            pointHoverBorderColor: '#fff',
            pointHoverBorderWidth: 2
        }]
    };

    const radarData = {
        labels: ['React', 'Backend', 'Three.js', 'System Design', 'Clean Code'],
        datasets: [{
            label: 'Skill Proficiency',
            data: [85, 72, 90, 65, 80],
            backgroundColor: 'rgba(35, 168, 89, 0.15)',
            borderColor: '#23A859',
            borderWidth: 2,
            pointBackgroundColor: '#23A859',
            pointBorderColor: '#fff',
            pointRadius: 4
        }]
    };

    return (
        <div className="max-w-7xl mx-auto space-y-16 animate-in fade-in slide-in-from-bottom-4 duration-1000 pb-20 px-4">
            <header className="flex flex-col items-center text-center pt-10 space-y-6">
                <span className="text-[10px] font-black text-[#23A859] uppercase tracking-[0.4em]">ACCOUSTIC LOGS V.04</span>
                <h1 className="text-8xl font-black text-white tracking-tighter italic uppercase leading-none transform -skew-x-2">
                    PERFORMANCE <span className="text-[#23A859]">INTELLIGENCE</span>
                </h1>
                <p className="text-gray-500 font-bold text-xl tracking-tight max-w-2xl">High-frequency data analysis of your learning velocity and neural acquisition patterns.</p>
            </header>

            {/* High Level Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                    { label: 'Weekly Velocity', value: `${data?.stats?.studyHours || 0}h`, icon: <FaClock className="text-[#23A859]" />, trend: 'Synchronized' },
                    { label: 'Quiz Accuracy', value: `${data?.stats?.averageScore || 0}%`, icon: <FaBrain className="text-[#23A859]" />, trend: 'Stable' },
                    { label: 'Consistency', value: `${data?.stats?.streak || 0}d`, icon: <FaFire className="text-[#23A859]" />, trend: 'Active' },
                    { label: 'Topics Mastered', value: `${data?.stats?.totalQuizzes || 0}`, icon: <FaChartArea className="text-[#23A859]" />, trend: 'Total' }

                ].map((m, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-[#0a0a0a] border border-white/5 p-8 rounded-xl relative overflow-hidden group hover:border-[#23A859]/30 transition-all"
                    >
                        <div className="absolute top-0 right-0 p-4 opacity-[0.05] group-hover:opacity-20 group-hover:scale-125 transition-all text-4xl">{m.icon}</div>
                        <p className="text-[10px] text-gray-600 font-extrabold uppercase tracking-widest mb-4">{m.label}</p>
                        <div className="flex items-baseline gap-3">
                            <p className="text-4xl font-black text-white tracking-tighter italic uppercase">{m.value}</p>
                            <p className="text-[9px] text-[#23A859] font-black uppercase tracking-widest opacity-60">{m.trend}</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Main Trend Chart */}
                <div className="lg:col-span-8">
                    <div className="h-[480px] p-10 bg-[#0a0a0a] border border-white/5 rounded-xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-[#23A859] opacity-[0.02] blur-[100px] pointer-events-none" />
                        <div className="flex justify-between items-start mb-12">
                            <div>
                                <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">Focus Time Trend</h3>
                                <p className="text-[11px] text-gray-600 font-bold uppercase tracking-widest mt-1">Activity metrics // last 7 cycles</p>
                            </div>
                            <div className="flex bg-black rounded-lg border border-white/5 p-1">
                                {['Day', 'Week', 'Month'].map(t => (
                                    <button key={t} className={`px-5 py-2 text-[10px] font-black uppercase tracking-widest rounded-md transition-all ${t === 'Week' ? 'bg-[#23A859] text-black' : 'text-gray-600 hover:text-white'}`}>
                                        {t}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="h-[280px]">
                            <Line data={lineData} options={commonOptions} />
                        </div>
                    </div>
                </div>

                {/* Radar Skill View */}
                <div className="lg:col-span-4">
                    <div className="h-[480px] p-10 bg-[#0a0a0a] border border-white/5 rounded-xl relative overflow-hidden">
                        <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter mb-1">Skill Matrix</h3>
                        <p className="text-[11px] text-gray-600 font-bold uppercase tracking-widest mb-10">Cross-dimensional audit</p>
                        <div className="h-[280px] filter grayscale hover:grayscale-0 transition-all duration-700">
                            <Radar data={radarData} options={{
                                ...commonOptions,
                                scales: {
                                    r: {
                                        backgroundColor: 'transparent',
                                        grid: { color: 'rgba(255,255,255,0.05)' },
                                        angleLines: { color: 'rgba(255,255,255,0.05)' },
                                        pointLabels: { color: 'rgba(255,255,255,0.4)', font: { size: 9, weight: '900', family: 'Inter' } },
                                        ticks: { display: false }
                                    }
                                }
                            }} />
                        </div>
                    </div>
                </div>

                {/* Weak Topic Heatmap Preview */}
                <div className="lg:col-span-12">
                    <div className="p-10 bg-[#0a0a0a] border border-white/5 rounded-xl">
                        <div className="flex items-center justify-between mb-10">
                            <div>
                                <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">AI Diagnostic Heatmap</h3>
                                <p className="text-[11px] text-gray-600 font-bold uppercase tracking-widest mt-1">Temporal learning stability map</p>
                            </div>
                            <div className="flex items-center gap-6">
                                <div className="flex items-center gap-2">
                                    <span className="w-2.5 h-2.5 rounded-sm bg-red-950 border border-red-900" />
                                    <span className="text-[9px] text-gray-600 font-black uppercase tracking-widest">CRITICAL</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="w-2.5 h-2.5 rounded-sm bg-[#23A859] shadow-[0_0_8px_rgba(35,168,89,0.4)]" />
                                    <span className="text-[9px] text-gray-600 font-black uppercase tracking-widest">OPTIMAL</span>
                                </div>
                            </div>
                        </div>
                        <div className="grid grid-cols-7 md:grid-cols-14 lg:grid-cols-28 gap-2">
                            {Array.from({ length: 56 }).map((_, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: i * 0.01 }}
                                    className={`aspect-square rounded-sm border border-white/[0.03] cursor-help relative group/cell ${i === 7 || i === 24 || i === 42
                                            ? 'bg-red-900/40 border-red-500/20'
                                            : (i % 3 === 0 ? 'bg-[#23A859]' : (i % 2 === 0 ? 'bg-[#23A859]/40' : 'bg-[#23A859]/10'))
                                        }`}
                                >
                                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 bg-white text-black text-[8px] font-black px-1.5 py-0.5 rounded opacity-0 group-hover/cell:opacity-100 transition-opacity pointer-events-none mb-1 z-10 whitespace-nowrap">
                                        CYCLE {i + 1}: {i === 7 || i === 24 || i === 42 ? 'ANOMALY' : 'STABLE'}
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Analytics;
