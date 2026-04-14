import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
};

export const fetchCourses = async () => {
    const response = await axios.get(`${API_URL}/courses`);
    return response.data;
};

export const fetchCourseDetails = async (id) => {
    const response = await axios.get(`${API_URL}/courses/${id}`);
    return response.data;
};

export const searchCourses = async (query) => {
    const response = await axios.get(`${API_URL}/courses/search?q=${query}`);
    return response.data;
};

export const importPlaylist = async (playlistData) => {
    const response = await axios.post(`${API_URL}/courses/import-playlist`, playlistData, {
        headers: getHeaders()
    });
    return response.data;
};

export const fetchProgress = async (courseId) => {
    const response = await axios.get(`${API_URL}/progress/${courseId}`, {
        headers: getHeaders()
    });
    return response.data;
};

export const markVideoComplete = async (courseId, videoId) => {
    const response = await axios.post(`${API_URL}/progress/complete-video`, { courseId, videoId }, {
        headers: getHeaders()
    });
    return response.data;
};

export const autoBuildCourse = async (topic) => {
    const response = await axios.post(`${API_URL}/courses/auto-build`, { topic }, {
        headers: getHeaders()
    });
    return response.data;
};

