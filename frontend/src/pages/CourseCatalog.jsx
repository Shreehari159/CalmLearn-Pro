import React, { useState, useEffect } from 'react';
import { fetchCourses } from '../services/courseService';
import CourseCard from '../components/CourseCard';
import SearchBar from '../components/SearchBar';
import { Loader2, BookOpen } from 'lucide-react';

const CourseCatalog = () => {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const getCourses = async () => {
            try {
                const data = await fetchCourses();
                setCourses(data.data);
            } catch (error) {
                console.error('Error fetching courses:', error);
            } finally {
                setLoading(false);
            }
        };
        getCourses();
    }, []);

    return (
        <div className="p-8 max-w-7xl mx-auto min-h-screen">
            <div className="mb-12 text-center animate-in">
                <h1 className="text-5xl font-extrabold mb-4 bg-gradient-to-r from-white to-gray-500 bg-clip-text text-transparent">
                    Neural Learning Hub
                </h1>
                <p className="text-gray-400 text-lg mb-8 max-w-2xl mx-auto">
                    Master the future with our curated collection of high-impact technical courses.
                </p>
                <SearchBar />
            </div>

            <div className="flex items-center gap-3 mb-8">
                <BookOpen className="text-tks-green w-6 h-6" />
                <h2 className="text-2xl font-bold">Featured Courses</h2>
            </div>

            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <Loader2 className="w-12 h-12 text-tks-green animate-spin" />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-12">
                    {courses.map((course) => (
                        <CourseCard key={course._id} course={course} />
                    ))}
                    {courses.length === 0 && (
                        <div className="col-span-full text-center py-12 glass-premium">
                            <p className="text-gray-400">No courses available yet. Start by searching or importing from YouTube.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default CourseCatalog;
