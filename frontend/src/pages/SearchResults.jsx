/**
 * SearchResults.jsx — Updated
 *
 * Changes:
 * - YouTube section now shows duration badge, description, and improved card layout
 * - Added "Load More" pagination button using YouTube pageToken
 * - youtubeService now returns structured { data, nextPageToken } format
 * - All existing local course & auto-build functionality preserved
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { searchCourses, autoBuildCourse } from '../services/courseService';
import { searchYouTube } from '../services/youtubeService';
import CourseCard from '../components/CourseCard';
import { Loader2, Youtube, Database, ExternalLink, PlusCircle, Sparkles, Clock, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';

const SearchResults = () => {
    const [searchParams] = useSearchParams();
    const query = searchParams.get('q');
    const navigate = useNavigate();

    const [localResults, setLocalResults] = useState([]);
    const [youtubeResults, setYoutubeResults] = useState([]);
    const [nextPageToken, setNextPageToken] = useState(null);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [importing, setImporting] = useState(null);

    // Fetch initial results when query changes
    useEffect(() => {
        if (!query) return;

        const performSearch = async () => {
            setLoading(true);
            setYoutubeResults([]);
            setNextPageToken(null);

            try {
                const [local, youtubeRes] = await Promise.all([
                    searchCourses(query),
                    searchYouTube(query)
                ]);

                setLocalResults(local.data || []);

                // New API returns { data: [...], nextPageToken: '...' }
                if (youtubeRes && youtubeRes.data) {
                    setYoutubeResults(youtubeRes.data);
                    setNextPageToken(youtubeRes.nextPageToken || null);
                } else if (Array.isArray(youtubeRes)) {
                    // Backward compatibility: old format returned a plain array
                    const formattedYoutube = youtubeRes.map(item => ({
                        videoId: item.id?.videoId || item.id,
                        title: item.snippet?.title || item.title,
                        thumbnail: item.snippet?.thumbnails?.high?.url || item.thumbnail,
                        channelTitle: item.snippet?.channelTitle || item.channelTitle,
                        duration: item.duration || null,
                        description: item.snippet?.description?.slice(0, 150) || item.description || ''
                    }));
                    setYoutubeResults(formattedYoutube);
                }
            } catch (error) {
                console.error('Search error:', error);
                toast.error('Failed to fetch search results. Please try again.');
            } finally {
                setLoading(false);
            }
        };

        performSearch();
    }, [query]);

    // Load more YouTube results (pagination)
    const handleLoadMore = async () => {
        if (!nextPageToken || loadingMore) return;
        setLoadingMore(true);
        try {
            const more = await searchYouTube(query, 12, nextPageToken);
            if (more && more.data) {
                setYoutubeResults(prev => [...prev, ...more.data]);
                setNextPageToken(more.nextPageToken || null);
            }
        } catch (error) {
            toast.error('Failed to load more results.');
        } finally {
            setLoadingMore(false);
        }
    };

    const handleAutoBuild = async (topic) => {
        setImporting(topic);
        try {
            const result = await autoBuildCourse(topic);
            toast.success('Course generated successfully!');
            if (result.data?._id) {
                navigate(`/course/${result.data._id}`);
            }
        } catch (error) {
            toast.error(error.response?.data?.error || 'Auto-build failed');
        } finally {
            setImporting(null);
        }
    };

    return (
        <div className="p-8 max-w-7xl mx-auto min-h-screen">
            <div className="mb-12">
                <h1 className="text-3xl font-bold mb-2">Search Results</h1>
                <p className="text-gray-400">Showing results for: <span className="text-tks-green font-bold">"{query}"</span></p>
            </div>

            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <Loader2 className="w-12 h-12 text-tks-green animate-spin" />
                </div>
            ) : (
                <div className="space-y-16">
                    {/* Local DB Results */}
                    <section>
                        <div className="flex items-center gap-3 mb-6">
                            <Database className="text-blue-400 w-6 h-6" />
                            <h2 className="text-2xl font-bold italic">Neural Network Courses</h2>
                        </div>
                        {localResults.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {localResults.map((course) => (
                                    <CourseCard key={course._id} course={course} />
                                ))}
                            </div>
                        ) : (
                            <div className="glass-premium p-8 rounded-2xl text-center text-gray-500">
                                No local courses found for this query.
                            </div>
                        )}
                    </section>

                    {/* Auto Build Action Banner */}
                    <section className="glass-premium p-8 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6 border-green-500/20">
                        <div>
                            <h2 className="text-2xl font-bold flex items-center gap-2 text-tks-green">
                                <Sparkles className="w-6 h-6" />
                                Auto-Build Course
                            </h2>
                            <p className="text-gray-400 mt-2 max-w-xl">
                                Let our AI curate the best YouTube content for <span className="text-white font-medium">"{query}"</span> and automatically structure it into a complete learning module with lessons and progress tracking.
                            </p>
                        </div>
                        <button
                            onClick={() => handleAutoBuild(query)}
                            disabled={importing === query}
                            className="btn-glass px-8 py-4 rounded-xl font-bold text-lg flex items-center gap-3 shrink-0"
                            style={{ background: 'rgba(35,168,89,0.1)', borderColor: 'rgba(35,168,89,0.3)', color: '#23A859' }}
                        >
                            {importing === query ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <Sparkles className="w-5 h-5" />
                            )}
                            {importing === query ? 'Generating Course...' : 'Generate New Course'}
                        </button>
                    </section>

                    {/* YouTube Results — Enhanced with duration and description */}
                    <section>
                        <div className="flex items-center gap-3 mb-6">
                            <Youtube className="text-red-500 w-6 h-6" />
                            <h2 className="text-2xl font-bold">Recommended from YouTube</h2>
                            {loading ? (
                                <span className="ml-auto text-sm text-gray-400 animate-pulse">Searching YouTube for learning videos...</span>
                            ) : youtubeResults.length > 0 && (
                                <span className="ml-auto text-sm text-gray-500">{youtubeResults.length} videos found</span>
                            )}
                        </div>

                        {loading ? (
                            <div className="flex flex-col items-center justify-center p-12 glass-premium rounded-2xl gap-4">
                                <Loader2 className="w-8 h-8 text-red-500 animate-spin" />
                                <p className="text-gray-500 font-bold italic">Analyzing YouTube database for educational content...</p>
                            </div>
                        ) : youtubeResults.length === 0 ? (
                            <div className="glass-premium p-12 rounded-2xl text-center">
                                <p className="text-gray-500 font-bold text-lg mb-2">No educational tutorials found for this specific query.</p>
                                <p className="text-gray-600 text-sm">Try broadening your search term or using keywords like "course", "tutorial", or "basics".</p>
                            </div>
                        ) : (
                            <>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                    {youtubeResults.map((video) => (
                                        <div key={video.videoId} className="glass-premium overflow-hidden group rounded-2xl flex flex-col">
                                            {/* Thumbnail */}
                                            <div className="relative aspect-video">
                                                <img
                                                    src={video.thumbnail}
                                                    alt={video.title}
                                                    className="w-full h-full object-cover transition-transform group-hover:scale-105"
                                                    loading="lazy"
                                                />
                                                {/* Duration Badge */}
                                                {video.duration && (
                                                    <span className="absolute bottom-2 right-2 bg-black/80 text-white text-xs font-bold px-2 py-1 rounded flex items-center gap-1">
                                                        <Clock className="w-3 h-3" />
                                                        {video.duration}
                                                    </span>
                                                )}
                                                {/* Play overlay */}
                                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                                                    <a
                                                        href={`https://www.youtube.com/watch?v=${video.videoId}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="p-3 bg-red-600 rounded-full hover:bg-red-700 transition-colors"
                                                    >
                                                        <ExternalLink className="w-5 h-5 text-white" />
                                                    </a>
                                                </div>
                                            </div>

                                            {/* Card Content */}
                                            <div className="p-4 flex flex-col flex-1">
                                                <h3 className="font-bold text-base mb-1 line-clamp-2 group-hover:text-tks-green transition-colors">
                                                    {video.title}
                                                </h3>
                                                <p className="text-xs text-gray-400 mb-2">{video.channelTitle}</p>
                                                {video.description && (
                                                    <p className="text-xs text-gray-500 line-clamp-2 mb-3">{video.description}</p>
                                                )}
                                                <div className="mt-auto">
                                                    <button
                                                        onClick={() => handleAutoBuild(`${video.title} from ${video.channelTitle}`)}
                                                        disabled={importing === `${video.title} from ${video.channelTitle}`}
                                                        className="flex items-center justify-center gap-2 w-full py-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors text-sm"
                                                    >
                                                        {importing === `${video.title} from ${video.channelTitle}` ? (
                                                            <Loader2 className="w-4 h-4 animate-spin" />
                                                        ) : (
                                                            <Sparkles className="w-4 h-4" />
                                                        )}
                                                        Build Course from Video
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Load More Button */}
                                {nextPageToken && (
                                    <div className="flex justify-center mt-10">
                                        <button
                                            onClick={handleLoadMore}
                                            disabled={loadingMore}
                                            className="flex items-center gap-3 px-8 py-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors font-medium"
                                        >
                                            {loadingMore ? (
                                                <Loader2 className="w-5 h-5 animate-spin" />
                                            ) : (
                                                <ChevronDown className="w-5 h-5" />
                                            )}
                                            {loadingMore ? 'Loading...' : 'Load More Videos'}
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </section>
                </div>
            )}
        </div>
    );
};

export default SearchResults;
