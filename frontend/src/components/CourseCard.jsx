import React from 'react';
import { Link } from 'react-router-dom';

const CourseCard = ({ course }) => {
    const { _id, title, instructor, thumbnail, videos, level, modules } = course;

    // Smart Thumbnail: Priority is course thumbnail, then first lesson, then placeholder
    const firstLessonThumb = videos?.[0]?.thumbnail || (modules?.[0]?.lessons?.[0]?.thumbnail);
    const displayThumbnail = thumbnail || firstLessonThumb || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80';
    
    // Total lessons count from either videos array or nested modules
    const lessonsCount = videos?.length || modules?.reduce((acc, m) => acc + (m.lessons?.length || 0), 0) || 0;

    return (
        <div className="glass-premium card-3d-premium overflow-hidden group">
            <div className="card-3d-content">
                <div className="relative aspect-video overflow-hidden">
                    <img
                        src={displayThumbnail}
                        alt={title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute top-3 left-3 flex gap-2">
                        <span className="px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-[10px] font-black tracking-widest text-[#23A859] border border-[#23A859]/30 uppercase italic">
                            {level}
                        </span>
                    </div>
                    <div className="absolute bottom-3 right-3 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-[10px] font-black text-white uppercase tracking-widest italic">
                        {lessonsCount} Lessons
                    </div>
                </div>

                <div className="p-6">
                    <h3 className="text-xl font-bold mb-2 group-hover:text-tks-green transition-colors line-clamp-2">
                        {title}
                    </h3>
                    <p className="text-gray-400 text-sm mb-4">
                        Instructor: <span className="text-white font-medium">{instructor}</span>
                    </p>

                    <Link
                        to={`/course/${_id}`}
                        className="btn-tks-green w-full justify-center rounded-xl"
                    >
                        Start Learning
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default CourseCard;
