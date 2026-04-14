import React, { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FaArrowUp, FaArrowDown, FaComment, FaTag, FaPlus, FaSearch, FaUserGraduate, FaChalkboardTeacher, FaChevronDown, FaPaperPlane, FaChevronRight } from 'react-icons/fa';
import { AuthContext } from '../context/AuthContext';
import io from 'socket.io-client';
import RichEditor from '../components/RichEditor';

const socket = io(window.location.origin.replace('3000', '5000'));

const Community = () => {
    const { user } = useContext(AuthContext);
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newPost, setNewPost] = useState({ title: '', content: '', tags: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [filter, setFilter] = useState('new');
    const [searchTag, setSearchTag] = useState('');
    const [expandedPost, setExpandedPost] = useState(null);
    const [comments, setComments] = useState({});
    const [newComment, setNewComment] = useState('');

    const fetchPosts = async () => {
        try {
            const res = await api.get(`/community?sort=${filter}${searchTag ? `&tag=${searchTag}` : ''}`);
            setPosts(res.data.data || []);
        } catch (err) {
            console.error('Failed to fetch posts:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPosts();

        socket.emit('join_community');
        socket.on('new_post', (post) => {
            setPosts(prev => [post, ...prev]);
            toast.success('New intelligence stream detected.');
        });

        return () => {
            socket.off('new_post');
        };
    }, [filter, searchTag]);

    const fetchComments = async (postId) => {
        try {
            const res = await api.get(`/community/comments/${postId}`);
            setComments(prev => ({ ...prev, [postId]: res.data.data }));
        } catch (err) {
            toast.error('Failed to load neural discussions.');
        }
    };

    const handleVote = async (postId, direction) => {
        try {
            const res = await api.post(`/community/vote/${postId}`, { direction });
            setPosts(posts.map(post =>
                post._id === postId ? { ...post, votes: res.data.data.votes } : post
            ));
        } catch (err) {
            toast.error('Vote synchronization failed.');
        }
    };

    const handleCreatePost = async (e) => {
        e.preventDefault();

        // Strip HTML tags (from RichEditor) to get plain-text length for validation
        const stripHtml = (html) => {
            const tmp = document.createElement('div');
            tmp.innerHTML = html || '';
            return tmp.textContent || tmp.innerText || '';
        };

        const titleTrimmed = newPost.title.trim();
        const contentPlain = stripHtml(newPost.content).trim();

        if (titleTrimmed.length < 10) return toast.error('Signal too short (min 10)');
        if (contentPlain.length < 10) return toast.error('Signal too short (min 10)');

        setIsSubmitting(true);
        
        const submitWithRetry = async (attempt = 1) => {
            try {
                const tagsArray = newPost.tags.split(',').map(t => t.trim()).filter(t => t !== '');
                const res = await api.post('/community', { ...newPost, title: titleTrimmed, tags: tagsArray });
                setPosts([res.data.data, ...posts]);
                setIsModalOpen(false);
                setNewPost({ title: '', content: '', tags: '' });
                toast.success('Intelligence Stream Published.');
            } catch (err) {
                if (attempt < 2) {
                    toast.loading('Connection unstable. Retrying...', { duration: 2000 });
                    return submitWithRetry(attempt + 1);
                }
                toast.error('Connection issue. Please retry.');
                console.error('Publishing failed after retries:', err);
            } finally {
                setIsSubmitting(false);
            }
        };

        await submitWithRetry();
    };

    const handleAddComment = async (postId) => {
        if (newComment.length < 5) return toast.error('Response too short.');
        try {
            const res = await api.post(`/community/comments/${postId}`, { content: newComment });
            setComments(prev => ({
                ...prev,
                [postId]: [...(prev[postId] || []), res.data.data]
            }));
            setNewComment('');
            toast.success('Tactical Response Logged.');
            setPosts(posts.map(p => p._id === postId ? { ...p, commentCount: (p.commentCount || 0) + 1 } : p));
        } catch (err) {
            toast.error('Failed to transmit response.');
        }
    };

    if (loading) return (
        <div className="flex flex-col justify-center items-center h-full gap-8 py-40 min-h-screen bg-black">
            <div className="w-20 h-20 border-2 border-[#23A859]/10 border-t-[#23A859] rounded-full animate-spin shadow-[0_0_50px_rgba(35,168,89,0.1)]" />
            <div className="text-center">
                <p className="text-3xl font-black text-white italic tracking-tighter uppercase">SYNCING COMMUNITY SIGNALS</p>
                <div className="flex justify-center gap-1 mt-2">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="w-1.5 h-1.5 bg-[#23A859] rounded-full animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
                    ))}
                </div>
            </div>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto space-y-16 p-6 animate-in fade-in duration-1000 pb-20">
            <header className="flex flex-col md:flex-row items-end justify-between gap-10 pt-10">
                <div className="space-y-4">
                    <span className="text-[10px] font-black text-[#23A859] uppercase tracking-[0.4em]">GLOBAL INTELLIGENCE HUB</span>
                    <h1 className="text-8xl font-black text-white tracking-tighter italic uppercase leading-none transform -skew-x-2">
                        COMMUNITY <span className="text-[#23A859]">HUB</span>
                    </h1>
                    <p className="text-gray-500 font-bold text-xl tracking-tight max-w-2xl">Exchange high-frequency tactical insights with 10k+ elite engineers.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-3 px-10 py-5 bg-[#23A859] text-black rounded-lg font-black text-[10px] uppercase tracking-[0.3em] shadow-2xl shadow-[#23A859]/20 hover:scale-105 active:scale-95 transition-all"
                >
                    <FaPlus className="text-sm" /> SHARE INSIGHT
                </button>
            </header>

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 bg-[#0a0a0a] border border-white/5 p-4 rounded-xl shadow-2xl">
                <div className="flex bg-black p-1 rounded-lg border border-white/5">
                    {['new', 'trending', 'voted'].map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-8 py-2.5 rounded-md text-[9px] font-black uppercase tracking-widest transition-all ${filter === f ? 'bg-[#23A859] text-black' : 'text-gray-600 hover:text-white'}`}
                        >
                            {f}
                        </button>
                    ))}
                </div>
                <div className="relative flex-1 lg:max-w-md">
                    <FaSearch className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-700" />
                    <input
                        type="text"
                        placeholder="FILTER BY TAG..."
                        value={searchTag}
                        onChange={(e) => setSearchTag(e.target.value)}
                        className="w-full pl-14 pr-6 py-4 bg-black border border-white/5 rounded-lg text-[10px] font-black uppercase tracking-widest text-white focus:border-[#23A859]/30 transition-all outline-none"
                    />
                </div>
            </div>

            <div className="space-y-6">
                {posts.map((post, i) => (
                    <motion.div
                        key={post._id}
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                    >
                        <div className="bg-[#0a0a0a] border border-white/5 rounded-xl hover:border-[#23A859]/20 transition-all group overflow-hidden relative shadow-xl">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-[#23A859] opacity-0 blur-[60px] group-hover:opacity-10 transition-all -mr-16 -mt-16" />

                            <div className="flex flex-col md:flex-row min-h-[200px]">
                                <div className="w-full md:w-[100px] bg-black/40 flex md:flex-col items-center justify-center gap-6 p-6 border-b md:border-b-0 md:border-r border-white/5">
                                    <button onClick={() => handleVote(post._id, 'up')} className="text-xl text-gray-700 hover:text-[#23A859] transition-colors active:scale-110"><FaArrowUp /></button>
                                    <span className="text-2xl font-black text-white italic tracking-tighter">{post.votes}</span>
                                    <button onClick={() => handleVote(post._id, 'down')} className="text-xl text-gray-700 hover:text-red-500 transition-colors active:scale-110"><FaArrowDown /></button>
                                </div>

                                <div className="flex-1 p-10 space-y-6">
                                    <div className="flex flex-wrap gap-3">
                                        {post.tags.map(tag => (
                                            <span key={tag} className="px-3 py-1 bg-[#23A859]/5 text-[#23A859] border border-[#23A859]/10 rounded text-[8px] font-black uppercase tracking-widest">{tag}</span>
                                        ))}
                                    </div>
                                    <div className="space-y-4">
                                        <h2 className="text-4xl font-black text-white group-hover:text-[#23A859] transition-all leading-tight tracking-tighter italic uppercase">{post.title}</h2>
                                        <div
                                            className="text-gray-500 text-lg leading-relaxed font-bold tracking-tight line-clamp-3 prose prose-invert prose-sm"
                                            dangerouslySetInnerHTML={{ __html: post.content }}
                                        />
                                    </div>
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-8 pt-6 border-t border-white/5">
                                        <button
                                            onClick={() => {
                                                if (expandedPost === post._id) setExpandedPost(null);
                                                else {
                                                    setExpandedPost(post._id);
                                                    fetchComments(post._id);
                                                }
                                            }}
                                            className="flex items-center gap-3 text-[10px] font-black text-gray-700 hover:text-white uppercase tracking-[0.3em] transition-all"
                                        >
                                            <FaComment className="text-lg text-[#23A859]" /> {post.commentCount || 0} DISCUSSIONS
                                        </button>

                                        <div className="flex items-center gap-4 text-[10px] font-black text-gray-700 uppercase tracking-widest ml-auto">
                                            <span className="text-gray-800">CONTRIBUTOR:</span>
                                            <span className="text-white italic">{post.author?.name || 'EXPLORER'}</span>
                                            <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-xs text-[#23A859] border border-white/5">
                                                {post.author?.role === 'mentor' ? <FaChalkboardTeacher /> : <FaUserGraduate />}
                                            </div>
                                            <span className="text-gray-800 ml-2">{new Date(post.createdAt).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <AnimatePresence>
                                {expandedPost === post._id && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="border-t border-white/5 bg-black/40 p-10 space-y-10"
                                    >
                                        <div className="space-y-6">
                                            {(comments[post._id] || []).map((comment) => (
                                                <div key={comment._id} className="flex gap-6 p-8 bg-black border border-white/5 rounded-xl group/comment hover:border-[#23A859]/20 transition-all">
                                                    <div className="w-10 h-10 rounded-full bg-white/[0.02] border border-white/5 flex items-center justify-center text-xs text-[#23A859]">
                                                        {comment.author?.role === 'mentor' ? <FaChalkboardTeacher /> : <FaUserGraduate />}
                                                    </div>
                                                    <div className="flex-1 space-y-4">
                                                        <div className="flex items-center gap-4">
                                                            <span className="text-[11px] font-black text-white italic uppercase tracking-tighter">{comment.author?.name}</span>
                                                            <span className="text-[9px] text-gray-700 font-black uppercase tracking-widest">{new Date(comment.createdAt).toLocaleTimeString()}</span>
                                                        </div>
                                                        <p className="text-gray-400 font-bold leading-relaxed">{comment.content}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="relative">
                                            <input
                                                type="text" value={newComment} onChange={(e) => setNewComment(e.target.value)} placeholder="INITIALIZE TACTICAL RESPONSE..."
                                                className="w-full pl-8 pr-16 py-5 bg-black border border-white/10 rounded-xl text-white outline-none focus:border-[#23A859]/50 transition-all font-bold text-sm uppercase italic"
                                                onKeyDown={(e) => e.key === 'Enter' && handleAddComment(post._id)}
                                            />
                                            <button onClick={() => handleAddComment(post._id)} className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-600 hover:text-[#23A859] transition-all text-xl"><FaPaperPlane /></button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </motion.div>
                ))}
            </div>

            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
                        <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="w-full max-w-4xl bg-[#0a0a0a] border border-white/10 rounded-xl p-16 shadow-[0_0_100px_rgba(35,168,89,0.1)] relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-20 opacity-[0.03] blur-[120px] bg-[#23A859] rounded-full -mr-40 -mt-40 w-96 h-96" />

                            <div className="space-y-4 mb-12 relative z-10">
                                <span className="text-[10px] font-black text-[#23A859] uppercase tracking-[0.4em]">INTEL TRANSMISSION</span>
                                <h2 className="text-6xl font-black text-white tracking-tighter italic uppercase leading-none transform -skew-x-2">SHARE <span className="text-[#23A859]">INSIGHT</span></h2>
                                <p className="text-gray-500 font-bold text-xl tracking-tight">Your technical intelligence fuel the ecosystem.</p>
                            </div>

                            <form onSubmit={handleCreatePost} className="space-y-8 relative z-10">
                                <div className="space-y-3">
                                    <label className="text-[9px] font-black text-gray-700 uppercase tracking-[0.3em] ml-2">SIGNAL TITLE</label>
                                    <input type="text" required placeholder="SUMMARIZE YOUR TECHNICAL INSIGHT..." className="w-full p-6 bg-black border border-white/5 rounded-xl text-white font-bold italic tracking-tight focus:border-[#23A859]/50 outline-none transition-all uppercase placeholder:text-gray-900" value={newPost.title} onChange={(e) => setNewPost({ ...newPost, title: e.target.value })} />
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[9px] font-black text-gray-700 uppercase tracking-[0.3em] ml-2">CORE INTELLIGENCE</label>
                                    <div className="bg-black border border-white/5 rounded-xl overflow-hidden focus-within:border-[#23A859]/50 transition-all">
                                        <RichEditor
                                            value={newPost.content}
                                            onChange={(val) => setNewPost({ ...newPost, content: val })}
                                            placeholder="Detailed architecture, code fragments, or tactical patterns..."
                                        />
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <label className="text-[9px] font-black text-gray-700 uppercase tracking-[0.3em] ml-2">CATEGORICAL TAGS</label>
                                    <div className="relative">
                                        <FaTag className="absolute left-8 top-1/2 -translate-y-1/2 text-gray-800" />
                                        <input type="text" placeholder="REACT, ARCHITECTURE, KUBERNETES..." className="w-full pl-16 pr-8 py-5 bg-black border border-white/5 rounded-xl text-white font-bold italic tracking-tight focus:border-[#23A859]/50 outline-none uppercase placeholder:text-gray-900" value={newPost.tags} onChange={(e) => setNewPost({ ...newPost, tags: e.target.value })} />
                                    </div>
                                </div>

                                <div className="flex flex-col sm:flex-row gap-6 pt-10 border-t border-white/5">
                                    <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-5 bg-white/5 border border-white/10 text-gray-400 font-black text-[10px] uppercase tracking-[0.3em] rounded-lg hover:bg-white/10 transition-all active:scale-95">ABORT</button>
                                    <button type="submit" disabled={isSubmitting} className="flex-[2] py-5 bg-[#23A859] text-black font-black text-[10px] uppercase tracking-[0.3em] rounded-lg shadow-2xl shadow-[#23A859]/20 hover:scale-[1.02] active:scale-[0.95] transition-all flex items-center justify-center gap-4 disabled:opacity-50">
                                        {isSubmitting ? <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" /> : <>TRANSMIT SIGNAL <FaChevronRight /></>}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Community;
