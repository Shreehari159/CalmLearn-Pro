import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Landing from './pages/Landing';
import Community from './pages/Community';
import Certificates from './pages/Certificates';
import ProtectedRoute from './components/ProtectedRoute';
import MockInterview from './pages/MockInterview';
import Analytics from './pages/Analytics';
import Badges from './pages/Badges';
import QuizList from './pages/QuizList';
import Quiz from './pages/Quiz';
import MainLayout from './layouts/MainLayout';
import MembershipSelection from './pages/MembershipSelection';
import CourseCatalog from './pages/CourseCatalog';
import CoursePlayer from './pages/CoursePlayer';
import SearchResults from './pages/SearchResults';
import DynamicQuiz from './pages/DynamicQuiz';
import CourseHub from './pages/CourseHub';
import AIStudyLab from './pages/AIStudyLab';

const AppRoutes = () => {
    const { isAuthenticated } = useContext(AuthContext);

    React.useEffect(() => {
        console.log("%c CALMLEARN MISSION INFRASTRUCTURE READY ", "background: #23A859; color: black; font-weight: bold; padding: 10px;");
    }, []);

    return (
        <Routes>
            <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route path="/dashboard" element={
                <ProtectedRoute>
                    <MainLayout><Dashboard /></MainLayout>
                </ProtectedRoute>
            } />
            <Route path="/community" element={
                <ProtectedRoute>
                    <MainLayout><Community /></MainLayout>
                </ProtectedRoute>
            } />
            <Route path="/quiz" element={
                <ProtectedRoute>
                    <MainLayout><QuizList /></MainLayout>
                </ProtectedRoute>
            } />
            <Route path="/quiz/:id" element={
                <ProtectedRoute>
                    <MainLayout><Quiz /></MainLayout>
                </ProtectedRoute>
            } />
            <Route path="/quiz/dynamic" element={
                <ProtectedRoute>
                    <MainLayout><DynamicQuiz /></MainLayout>
                </ProtectedRoute>
            } />
            <Route path="/certificates" element={
                <ProtectedRoute>
                    <MainLayout><Certificates /></MainLayout>
                </ProtectedRoute>
            } />
            <Route path="/analytics" element={
                <ProtectedRoute>
                    <MainLayout><Analytics /></MainLayout>
                </ProtectedRoute>
            } />
            <Route path="/badges" element={
                <ProtectedRoute>
                    <MainLayout><Badges /></MainLayout>
                </ProtectedRoute>
            } />
            <Route path="/interview" element={
                <ProtectedRoute>
                    <MainLayout><MockInterview /></MainLayout>
                </ProtectedRoute>
            } />
            <Route path="/membership" element={
                <ProtectedRoute>
                    <MainLayout><MembershipSelection /></MainLayout>
                </ProtectedRoute>
            } />
            <Route path="/courses" element={
                <ProtectedRoute>
                    <MainLayout><CourseHub /></MainLayout>
                </ProtectedRoute>
            } />
            <Route path="/course/:id" element={
                <ProtectedRoute>
                    <MainLayout><CoursePlayer /></MainLayout>
                </ProtectedRoute>
            } />
            <Route path="/search" element={
                <ProtectedRoute>
                    <MainLayout><SearchResults /></MainLayout>
                </ProtectedRoute>
            } />
            <Route path="/study" element={
                <ProtectedRoute>
                    <MainLayout><AIStudyLab /></MainLayout>
                </ProtectedRoute>
            } />
            <Route path="/ai-study-lab" element={
                <ProtectedRoute>
                    <MainLayout><AIStudyLab /></MainLayout>
                </ProtectedRoute>
            } />

            <Route path="*" element={<Navigate to="/" />} />
        </Routes>
    );
};

function App() {
    return (
        <Router>
            <Toaster position="top-right" />
            <AuthProvider>
                <AppRoutes />
            </AuthProvider>
        </Router>
    );
}

export default App;
