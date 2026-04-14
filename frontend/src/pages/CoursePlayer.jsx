import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchCourseDetails, fetchProgress, markVideoComplete } from '../services/courseService';
import YouTubePlayer from '../components/YouTubePlayer';
import { Loader2, CheckCircle2, PlayCircle, Trophy, ArrowLeft } from 'lucide-react';

const CoursePlayer = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [course, setCourse] = useState(null);
    const [progress, setProgress] = useState(null);
    const [currentVideo, setCurrentVideo] = useState(null);
    const [loading, setLoading] = useState(true);
    
    // AI Enhanced States
    const [activeTab, setActiveTab] = useState('video'); // 'video', 'notes', 'quiz'
    const [selectedAnswers, setSelectedAnswers] = useState({});
    const [quizSubmitted, setQuizSubmitted] = useState(false);

    useEffect(() => {
        const loadData = async () => {
            try {
                const [courseData, progressData] = await Promise.all([
                    fetchCourseDetails(id),
                    fetchProgress(id)
                ]);
                setCourse(courseData.data);
                setProgress(progressData);
                if (courseData.data.videos?.length > 0) {
                    setCurrentVideo(courseData.data.videos[0]);
                }
            } catch (error) {
                console.error('Error loading course details:', error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [id]);

    const handleVideoComplete = async () => {
        if (!currentVideo) return;
        try {
            const updatedProgress = await markVideoComplete(id, currentVideo.videoId);
            setProgress(updatedProgress);
        } catch (error) {
            console.error('Error updating progress:', error);
        }
    };

    // Find which module the current video belongs to (to get its notes/quiz)
    const currentModule = course?.modules?.find(m => 
        m.lessons?.some(l => l.videoId === currentVideo?.videoId)
    );

    const handleTabChange = (tab) => {
        setActiveTab(tab);
        if (tab !== 'quiz') {
            setSelectedAnswers({});
            setQuizSubmitted(false);
        }
    };

    const handleAnswerSelect = (qIndex, oIndex) => {
        if (quizSubmitted) return;
        setSelectedAnswers(prev => ({ ...prev, [qIndex]: oIndex }));
    };

    const submitQuiz = () => {
        setQuizSubmitted(true);
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <Loader2 className="w-12 h-12 text-tks-green animate-spin" />
            </div>
        );
    }

    if (!course) return <div className="p-8 text-center">Course not found</div>;

    return (
        <div className="flex flex-col lg:flex-row h-screen overflow-hidden bg-black">
            {/* Sidebar / Lesson List */}
            <div className="w-full lg:w-96 glass-morphism border-r border-white/5 h-full flex flex-col order-2 lg:order-1">
                <div className="p-6 border-b border-white/5">
                    <button
                        onClick={() => navigate('/courses')}
                        className="flex items-center gap-2 text-gray-400 hover:text-white mb-4 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" /> Back to Catalog
                    </button>
                    <h2 className="text-xl font-bold mb-2 truncate">{course.title}</h2>
                    <div className="relative h-2 w-full bg-white/10 rounded-full overflow-hidden mb-2">
                        <div
                            className="absolute top-0 left-0 h-full bg-tks-green transition-all duration-500"
                            style={{ width: `${progress?.completionPercentage || 0}%` }}
                        ></div>
                    </div>
                    <p className="text-xs text-gray-400 flex justify-between">
                        <span>{progress?.completionPercentage || 0}% Complete</span>
                        <span>{progress?.completedVideos?.length || 0} / {course.videos?.length || 0} Lessons</span>
                    </p>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
                    {course.videos?.map((video, index) => {
                        const isCompleted = progress?.completedVideos?.includes(video.videoId);
                        const isActive = currentVideo?.videoId === video.videoId;

                        return (
                            <button
                                key={video.videoId}
                                onClick={() => setCurrentVideo(video)}
                                className={`w-full p-4 rounded-xl flex items-center gap-4 transition-all text-left ${isActive
                                        ? 'bg-tks-green/10 border border-tks-green/30 text-white'
                                        : 'hover:bg-white/5 border border-transparent text-gray-400'
                                    }`}
                            >
                                <div className="relative flex-shrink-0">
                                    {isCompleted ? (
                                        <CheckCircle2 className="w-6 h-6 text-tks-green" />
                                    ) : (
                                        <PlayCircle className={`w-6 h-6 ${isActive ? 'text-tks-green' : 'text-gray-600'}`} />
                                    )}
                                    <span className="absolute -top-1 -left-1 text-[10px] opacity-50">{index + 1}</span>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className={`text-sm font-medium truncate ${isActive ? 'text-tks-green' : ''}`}>
                                        {video.title}
                                    </p>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 h-full bg-[#0a0a0a] overflow-y-auto order-1 lg:order-2">
                <div className="max-w-5xl mx-auto p-4 lg:p-8">
                    {currentVideo ? (
                        <div className="space-y-6 animate-in">
                            
                            {/* AI Feature Tabs */}
                            {course.aiGenerated && currentModule && (
                                <div className="flex bg-white/5 p-1 rounded-xl mb-6 w-fit border border-white/10">
                                    <button
                                        onClick={() => handleTabChange('video')}
                                        className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'video' ? 'bg-tks-green text-black shadow-lg shadow-tks-green/20' : 'text-gray-400 hover:text-white'}`}
                                    >
                                        Video Lesson
                                    </button>
                                    <button
                                        onClick={() => handleTabChange('notes')}
                                        className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'notes' ? 'bg-tks-green text-black shadow-lg shadow-tks-green/20' : 'text-gray-400 hover:text-white'}`}
                                    >
                                        AI Notes
                                    </button>
                                    <button
                                        onClick={() => handleTabChange('quiz')}
                                        className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'quiz' ? 'bg-tks-green text-black shadow-lg shadow-tks-green/20' : 'text-gray-400 hover:text-white'}`}
                                    >
                                        Module Quiz
                                    </button>
                                </div>
                            )}

                            {/* Conditional Rendering based on Tab */}
                            <div className="bg-[#111] border border-white/10 rounded-2xl overflow-hidden shadow-2xl relative min-h-[400px]">
                                {activeTab === 'video' && (
                                    <>
                                        <YouTubePlayer
                                            videoId={currentVideo.videoId}
                                            onComplete={handleVideoComplete}
                                        />
                                        <div className="p-6">
                                            <div className="flex justify-between items-start gap-6">
                                                <div>
                                                    <h1 className="text-2xl lg:text-3xl font-bold mb-2">{currentVideo.title}</h1>
                                                    <p className="text-gray-400">{course.instructor} • {course.level}</p>
                                                </div>
                                                {progress?.completionPercentage === 100 && (
                                                    <div className="flex items-center gap-2 bg-tks-green/20 text-tks-green px-4 py-2 rounded-xl border border-tks-green/30 animate-bounce">
                                                        <Trophy className="w-5 h-5" />
                                                        <span className="font-bold">Course Completed!</span>
                                                    </div>
                                                )}
                                            </div>
                                            
                                            <div className="mt-8 pt-8 border-t border-white/10">
                                                <h3 className="text-lg font-bold mb-3">About this Course</h3>
                                                <p className="text-gray-400 leading-relaxed max-w-3xl">
                                                    {course.description}
                                                    {course.summary && (
                                                        <span className="block mt-4 text-tks-green/80 italic">"{course.summary}"</span>
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    </>
                                )}

                                {activeTab === 'notes' && currentModule?.notes && (
                                    <div className="p-8 prose prose-invert prose-emerald max-w-none">
                                        <h2 className="text-2xl font-bold mb-6 text-tks-green border-b border-tks-green/20 pb-4">📝 {currentModule.title} - AI Study Notes</h2>
                                        {/* Simple rendering for now, could add a markdown parser library later if needed */}
                                        <div className="whitespace-pre-wrap font-sans text-gray-300 leading-relaxed text-lg" dangerouslySetInnerHTML={{
                                            __html: currentModule.notes
                                                .replace(/### (.*)/g, '<h3 class="text-xl font-bold mt-6 mb-3 text-white">$1</h3>')
                                                .replace(/## (.*)/g, '<h2 class="text-2xl font-bold mt-8 mb-4 text-tks-green/90">$1</h2>')
                                                .replace(/\*\*(.*?)\*\*/g, '<strong class="text-white">$1</strong>')
                                                .replace(/- (.*)/g, '<li class="ml-4 list-disc marker:text-tks-green">$1</li>')
                                        }} />
                                    </div>
                                )}

                                {activeTab === 'quiz' && currentModule?.quiz && (
                                    <div className="p-8 max-w-3xl mx-auto">
                                        <h2 className="text-2xl font-bold mb-8 flex items-center gap-3">
                                            <span className="bg-tks-green text-black w-10 h-10 rounded-xl flex items-center justify-center">🎯</span>
                                            Knowledge Check: {currentModule.title}
                                        </h2>
                                        
                                        <div className="space-y-8">
                                            {currentModule.quiz.map((q, qIndex) => (
                                                <div key={qIndex} className="bg-white/5 border border-white/10 rounded-2xl p-6">
                                                    <p className="text-lg font-medium text-white mb-6"><span className="text-tks-green mr-2">{qIndex + 1}.</span> {q.question}</p>
                                                    <div className="space-y-3">
                                                        {q.options.map((opt, oIndex) => {
                                                            const isSelected = selectedAnswers[qIndex] === oIndex;
                                                            const isCorrect = q.correctAnswer === oIndex;
                                                            
                                                            let btnClass = 'bg-[#151515] border-white/10 text-gray-300 hover:border-tks-green/50';
                                                            
                                                            if (quizSubmitted) {
                                                                if (isCorrect) btnClass = 'bg-tks-green/20 border-tks-green text-tks-green';
                                                                else if (isSelected && !isCorrect) btnClass = 'bg-red-500/10 border-red-500/50 text-red-400';
                                                            } else if (isSelected) {
                                                                btnClass = 'bg-tks-green/10 border-tks-green/50 text-tks-green';
                                                            }

                                                            return (
                                                                <button
                                                                    key={oIndex}
                                                                    onClick={() => handleAnswerSelect(qIndex, oIndex)}
                                                                    disabled={quizSubmitted}
                                                                    className={`w-full p-4 rounded-xl border text-left transition-all flex items-center gap-4 ${btnClass}`}
                                                                >
                                                                    <div className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 ${quizSubmitted && isCorrect ? 'border-tks-green bg-tks-green text-black' : isSelected ? 'border-tks-green' : 'border-gray-500'}`}>
                                                                        {quizSubmitted && isCorrect && <CheckCircle2 className="w-4 h-4" />}
                                                                        {(!quizSubmitted || !isCorrect) && isSelected && <div className="w-3 h-3 bg-tks-green rounded-full"></div>}
                                                                    </div>
                                                                    <span className="flex-1">{opt}</span>
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                    
                                                    {quizSubmitted && (
                                                        <div className={`mt-6 p-4 rounded-xl text-sm ${selectedAnswers[qIndex] === q.correctAnswer ? 'bg-tks-green/10 text-tks-green border border-tks-green/20' : 'bg-white/5 text-gray-300 border border-white/10'}`}>
                                                            <strong className="block mb-1">{selectedAnswers[qIndex] === q.correctAnswer ? '✨ Correct!' : '💡 Explanation:'}</strong>
                                                            {q.explanation}
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>

                                        {!quizSubmitted && Object.keys(selectedAnswers).length === currentModule.quiz.length && (
                                            <button 
                                                onClick={submitQuiz}
                                                className="mt-8 w-full py-4 bg-tks-green text-black font-bold rounded-xl hover:bg-opacity-90 transition-all text-lg shadow-[0_0_30px_rgba(35,168,89,0.3)] hover:shadow-[0_0_40px_rgba(35,168,89,0.5)] transform hover:-translate-y-1"
                                            >
                                                Submit Answers
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-center">
                            <Loader2 className="w-12 h-12 text-tks-green animate-spin mb-4" />
                            <p className="text-gray-400">Loading learning module...</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CoursePlayer;
