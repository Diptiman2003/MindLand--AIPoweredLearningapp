import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/Auth/LoginPage';
import RegisterPage from './pages/Auth/RegisterPage';
import NotFoundPage from './pages/NotFoundPage';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import DashboardPage from './pages/Dashboard/DashboardPage';
import DocumentListPage from './pages/Documents/DocumentListPage';
import DocumentDetailPage from './pages/Documents/DocumentDetailPage';
import FlashcardListPage from './pages/Flashcard/FlashcardListPage';
import FlashcardPage from './pages/Flashcard/FlashcardPage';


import QuizResultsPage from './pages/Quizzes/QuizResultPage';
import ProfilePage from './pages/Profile/ProfilePage';
import { useAuth } from './context/AuthContext';
import QuizTakePage from './pages/Quizzes/QuizTakePage';

const App = () => {
 const {isAuthenticated,  loading } = useAuth()

if(loading) {
  return (
  <div className='flex items-center justify-center h-screen'>
    <p>Loading...</p>
    </div>
  );
}

return (
  <Router>
    <Routes>
      <Route path='/' element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />}
      />
      <Route path='/login' element={<LoginPage />} />
      <Route path='/register' element={<RegisterPage />} />

      {/* Protected routes */}
      <Route element={<ProtectedRoute />}>
        <Route path='/Dashboard' element={<DashboardPage/>} />
        <Route path='/Documents' element={<DocumentListPage/>} />
        <Route path='/Documents/:id' element={<DocumentDetailPage/>} />
        <Route path='/Flashcards' element={<FlashcardListPage/>} />
        <Route path='/Documents/:id/flashcards' element={<FlashcardPage/>} />
        <Route path='/Quizzes/:quizid' element={<QuizTakePage/>} />
        <Route path='/Quizzes/:quizid/results' element={<QuizResultsPage/>} />
        <Route path='/Profile' element={<ProfilePage/>} />
      </Route>

      <Route path='*' element={<NotFoundPage />} />
    </Routes>
  </Router> 

);



}

export default App