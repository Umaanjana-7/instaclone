import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import './App.css';

// Lazy load components for better performance
const Login = lazy(() => import('./pages/Login'));
const Home = lazy(() => import('./pages/Home'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const PostDetail = lazy(() => import('./pages/PostDetail'));
const CreatePost = lazy(() => import('./components/CreatePost'));
// const Explore = lazy(() => import('./pages/Explore'));
// const Direct = lazy(() => import('./pages/Direct'));
// const Notifications = lazy(() => import('./pages/Notifications'));
// const Saved = lazy(() => import('./pages/Saved'));
// const Settings = lazy(() => import('./pages/Settings'));

// Layout component for protected routes
const ProtectedLayout = () => {
  return (
    <div className="app-layout">
      <Outlet />
    </div>
  );
};

// Loading component
const LoadingSpinner = () => (
  <div className="loading-container">
    <div className="spinner">
      <div className="spinner-inner"></div>
    </div>
    <p>Loading Instagram...</p>
  </div>
);

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <Router>
      <div className="app">
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            {/* Public Routes */}
            <Route 
              path="/login" 
              element={!user ? <Login /> : <Navigate to="/" />} 
            />
            
            <Route 
              path="/register" 
              element={!user ? <Login /> : <Navigate to="/" />} 
            />

            {/* Protected Routes */}
            <Route element={<ProtectedLayout />}>
              <Route 
                path="/" 
                element={user ? <Home /> : <Navigate to="/login" />} 
              />
              
              <Route 
                path="/create" 
                element={user ? <CreatePost /> : <Navigate to="/login" />} 
              />
              
              <Route 
                path="/explore" 
                element={user ? <Explore /> : <Navigate to="/login" />} 
              />
              
              <Route 
                path="/direct" 
                element={user ? <Direct /> : <Navigate to="/login" />} 
              />
              
              <Route 
                path="/direct/:userId" 
                element={user ? <Direct /> : <Navigate to="/login" />} 
              />
              
              <Route 
                path="/notifications" 
                element={user ? <Notifications /> : <Navigate to="/login" />} 
              />
              
              <Route 
                path="/saved" 
                element={user ? <Saved /> : <Navigate to="/login" />} 
              />
              
              <Route 
                path="/settings" 
                element={user ? <Settings /> : <Navigate to="/login" />} 
              />
              
              <Route 
                path="/profile/:userId" 
                element={user ? <ProfilePage /> : <Navigate to="/login" />} 
              />
              
              <Route 
                path="/post/:postId" 
                element={user ? <PostDetail /> : <Navigate to="/login" />} 
              />
              
              <Route 
                path="/edit/profile" 
                element={user ? <ProfilePage /> : <Navigate to="/login" />} 
              />
            </Route>

            {/* Catch all route - redirect to home or login */}
            <Route 
              path="*" 
              element={<Navigate to={user ? "/" : "/login"} />} 
            />
          </Routes>
        </Suspense>
      </div>
    </Router>
  );
}

export default App;