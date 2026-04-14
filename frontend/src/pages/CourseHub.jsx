/**
 * CourseHub.jsx
 * Premium learning directory with advanced filtering and auto-build integration.
 * Replaces basic CourseCatalog and enhances the Learning portal experience.
 */

import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { FaSearch, FaBookOpen, FaFilter, FaTachometerAlt, FaLayerGroup, FaPlusSquare, FaMagic, FaChartBar } from 'react-icons/fa';
import { AuthContext } from '../context/AuthContext';
import CourseCard from '../components/CourseCard';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const CourseHub = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [courses, setCourses] = useState([]);
    const [filteredCourses, setFilteredCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    
    // Filters
    const [filters, setFilters] = useState({
        level: 'All',
        category: 'All'
    });

    const categories = ['All', 'Technology', 'AI Generated', 'AI', 'Bootcamp', 'Science'];
    const levels = ['All', 'Beginner', 'Intermediate', 'Advanced'];

    useEffect(() => {
        const fetchAllCourses = async () => {
            try {
                const res = await api.get('/courses');
                const data = res.data.data || [];
                setCourses(data);
                setFilteredCourses(data);
            } catch (err) {
                toast.error('Sync error in Hub.');
            } finally {
                setLoading(false);
            }
        };
        fetchAllCourses();
    }, []);

    useEffect(() => {
        let result = courses;
        if (filters.level !== 'All') result = result.filter(c => c.level === filters.level);
        if (filters.category !== 'All') result = result.filter(c => c.category === filters.category);
        if (searchQuery) {
            result = result.filter(c => 
                c.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                c.description?.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }
        setFilteredCourses(result);
    }, [filters, searchQuery, courses]);

    if (loading) return (
        <div className="flex flex-col justify-center items-center h-full gap-8 py-40 min-h-screen">
            <div className="w-16 h-16 border-2 border-dashed border-[#23A859] rounded-full animate-spin" />
            <p className="text-xl font-black text-white italic uppercase tracking-[0.3em]">ALIGNING HUB DATA</p>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto space-y-12 p-6 animate-in fade-in duration-1000 pb-32">
            <header className="space-y-6 pt-10">
                <span className="text-[10px] font-black text-[#23A859] uppercase tracking-[0.5em]">SYSTEM DIRECTORY</span>
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">
                    <h1 className="text-8xl font-black text-white tracking-tighter italic uppercase leading-none transform -skew-x-2">
                        COURSE <span className="text-[#23A859]">HUB</span>
                    </h1>
                    <div className="flex bg-[#0a0a0a] border border-white/5 p-2 rounded-xl w-full lg:w-fit">
                        <div className="relative group w-full lg:w-96">
                            <FaSearch className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-700" />
                            <input
                                type="text"
                                placeholder="INDEX SEARCH..."
                                className="w-full bg-transparent p-5 pl-14 text-[10px] uppercase font-black tracking-widest text-white outline-none"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <button 
                            onClick={() => navigate(`/search?q=${searchQuery || 'Docker'}`)}
                            className="px-8 bg-[#23A859] text-black text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-[#1e8f4b] transition-colors"
                        >
                            QUERY
                        </button>
                    </div>
                </div>
            </header>

            {/* Quick Stats & Action */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-premium p-8 rounded-2xl flex items-center justify-between group hover:border-[#23A859]/30 transition-all">
                    <div>
                        <p className="text-[9px] font-black text-gray-700 uppercase tracking-widest mb-1">TOTAL ASSETS</p>
                        <p className="text-4xl font-black text-white italic tracking-tighter">{courses.length}</p>
                    </div>
                    <FaLayerGroup className="text-4xl text-white/5 group-hover:text-[#23A859]/20 transition-all" />
                </div>
                <div className="glass-premium p-8 rounded-2xl flex items-center justify-between group hover:border-[#23A859]/30 transition-all">
                    <div>
                        <p className="text-[9px] font-black text-gray-700 uppercase tracking-widest mb-1">LEARNING PATHS</p>
                        <p className="text-4xl font-black text-white italic tracking-tighter">{[...new Set(courses.map(c => c.category))].length}</p>
                    </div>
                    <FaChartBar className="text-4xl text-white/5 group-hover:text-[#23A859]/20 transition-all" />
                </div>
                <button 
                  onClick={() => navigate('/search?q=Docker')}
                  className="bg-[#23A859]/10 border border-[#23A859]/30 p-8 rounded-2xl flex items-center justify-between group hover:bg-[#23A859] transition-all"
                >
                    <div className="text-left">
                        <p className="text-[9px] font-black text-[#23A859] group-hover:text-black uppercase tracking-widest mb-1">AUTO GENERATION</p>
                        <p className="text-2xl font-black text-white group-hover:text-black italic tracking-tighter uppercase">NEW COURSE</p>
                    </div>
                    <FaMagic className="text-3xl text-[#23A859] group-hover:text-black transition-all" />
                </button>
            </div>

            {/* Hub Filters */}
            <section className="p-8 bg-[#0a0a0a] border border-white/5 rounded-2xl space-y-8">
                <div className="flex flex-col md:flex-row gap-12">
                    <div className="space-y-4">
                        <p className="text-[9px] font-black text-gray-700 uppercase tracking-[0.3em] flex items-center gap-2">
                           <FaLayerGroup className="text-[#23A859]" /> CATEGORY
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {categories.map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => setFilters({ ...filters, category: cat })}
                                    className={`px-4 py-2 rounded border text-[9px] font-black uppercase tracking-widest transition-all ${filters.category === cat ? 'bg-[#23A859] text-black border-[#23A859]' : 'border-white/5 text-gray-500 hover:text-white'}`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="space-y-4">
                        <p className="text-[9px] font-black text-gray-700 uppercase tracking-[0.3em] flex items-center gap-2">
                           <FaTachometerAlt className="text-[#23A859]" /> DIFFICULTY
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {levels.map(lvl => (
                                <button
                                    key={lvl}
                                    onClick={() => setFilters({ ...filters, level: lvl })}
                                    className={`px-4 py-2 rounded border text-[9px] font-black uppercase tracking-widest transition-all ${filters.level === lvl ? 'bg-[#23A859] text-black border-[#23A859]' : 'border-white/5 text-gray-500 hover:text-white'}`}
                                >
                                    {lvl}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Course Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                {filteredCourses.map((course) => (
                    <CourseCard key={course._id} course={course} />
                ))}
                
                {filteredCourses.length === 0 && (
                    <div className="col-span-full py-40 flex flex-col items-center gap-6 opacity-30">
                        <FaLayerGroup className="text-6xl" />
                        <p className="text-2xl font-black italic uppercase tracking-tighter">No modules matching current filters.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CourseHub;
