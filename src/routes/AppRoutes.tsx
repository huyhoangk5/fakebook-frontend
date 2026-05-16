import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { type RootState, type AppDispatch } from '../features/store';
import { fetchMe } from '../features/authSlice';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import ProfilePage from '../pages/ProfilePage';
import HomePage from '../pages/HomePage';
import SavedPostsPage from '../pages/SavedPostsPage';
import FriendsPage from '../pages/FriendsPage';
import SearchPage from '../pages/SearchPage';
import PostDetailPage from '../pages/PostDetailPage';
import MessengerPage from '../pages/MessengerPage';
import Navbar from '../components/ui/Navbar';

const AppRoutes = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (isAuthenticated && (!user || !user.id)) {
      dispatch(fetchMe());
    }
  }, [isAuthenticated, user, dispatch]);

  const AuthLayout = ({ children }: { children: React.ReactNode }) => (
    <div className="bg-fb-bg min-h-screen">
      <Navbar />
      {children}
    </div>
  );

  return (
    <Routes>
      <Route 
        path="/" 
        element={isAuthenticated ? <AuthLayout><HomePage /></AuthLayout> : <Navigate to="/login" />} 
      />
      <Route 
        path="/profile/:username" 
        element={isAuthenticated ? <AuthLayout><ProfilePage /></AuthLayout> : <Navigate to="/login" />} 
      />
      <Route 
        path="/messages" 
        element={isAuthenticated ? <AuthLayout><MessengerPage /></AuthLayout> : <Navigate to="/login" />} 
      />
      <Route 
        path="/saved-posts" 
        element={isAuthenticated ? <AuthLayout><SavedPostsPage /></AuthLayout> : <Navigate to="/login" />} 
      />
      <Route 
        path="/friends" 
        element={isAuthenticated ? <AuthLayout><FriendsPage /></AuthLayout> : <Navigate to="/login" />} 
      />
      <Route 
        path="/post/:id" 
        element={isAuthenticated ? <AuthLayout><PostDetailPage /></AuthLayout> : <Navigate to="/login" />} 
      />
      <Route 
        path="/search" 
        element={isAuthenticated ? <AuthLayout><SearchPage /></AuthLayout> : <Navigate to="/login" />} 
      />
      <Route 
        path="/login" 
        element={!isAuthenticated ? <LoginPage /> : <Navigate to="/" />} 
      />
      <Route 
        path="/register" 
        element={!isAuthenticated ? <RegisterPage /> : <Navigate to="/" />} 
      />
      <Route path="*" element={<div>404 Not Found</div>} />
    </Routes>
  );
};

export default AppRoutes;
