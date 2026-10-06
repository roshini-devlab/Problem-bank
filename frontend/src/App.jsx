import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import NotFound from './pages/NotFound';
import ProtectedRoute from './components/ProtectedRoute';

// Phase 2 Pages
import Problems from './pages/Problems';
import ProblemDetail from './pages/ProblemDetail';
import ProblemCreate from './pages/ProblemCreate';
import ProblemEdit from './pages/ProblemEdit';
import MyApplications from './pages/MyApplications';
import Bookmarks from './pages/Bookmarks';
import Teams from './pages/Teams';
import TeamWorkspace from './pages/TeamWorkspace';
import Recommendations from './pages/Recommendations';
import Profile from './pages/Profile';

// Phase 3 Pages
import StudentAnalytics from './pages/StudentAnalytics';
import OrganizationAnalytics from './pages/OrganizationAnalytics';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Home />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            
            {/* Backward compatibility with Phase 1 */}
            <Route path="browse-problems" element={<Navigate to="/problems" replace />} />

            {/* Phase 2: Problem Bank & Details */}
            <Route path="problems" element={<Problems />} />
            <Route path="problems/:id" element={<ProblemDetail />} />

            {/* Phase 2: Organization Problem Management */}
            <Route
              path="problems/create"
              element={
                <ProtectedRoute allowedRoles={['organization', 'admin']}>
                  <ProblemCreate />
                </ProtectedRoute>
              }
            />
            <Route
              path="problems/:id/edit"
              element={
                <ProtectedRoute allowedRoles={['organization', 'admin']}>
                  <ProblemEdit />
                </ProtectedRoute>
              }
            />

            {/* Phase 2: Applications & Bookmarks */}
            <Route
              path="my-applications"
              element={
                <ProtectedRoute>
                  <MyApplications />
                </ProtectedRoute>
              }
            />
            <Route
              path="bookmarks"
              element={
                <ProtectedRoute allowedRoles={['student', 'admin']}>
                  <Bookmarks />
                </ProtectedRoute>
              }
            />

            {/* Phase 2: Teams & Team Workspace */}
            <Route
              path="teams"
              element={
                <ProtectedRoute>
                  <Teams />
                </ProtectedRoute>
              }
            />
            <Route
              path="teams/:id"
              element={
                <ProtectedRoute>
                  <TeamWorkspace />
                </ProtectedRoute>
              }
            />

            {/* Phase 2: AI Recommendations & Student Profile */}
            <Route
              path="recommendations"
              element={
                <ProtectedRoute allowedRoles={['student', 'admin']}>
                  <Recommendations />
                </ProtectedRoute>
              }
            />
            <Route
              path="profile"
              element={
                <ProtectedRoute allowedRoles={['student', 'admin']}>
                  <Profile />
                </ProtectedRoute>
              }
            />

            {/* Phase 3: Analytics & Administration */}
            <Route
              path="student/analytics"
              element={
                <ProtectedRoute allowedRoles={['student', 'admin']}>
                  <StudentAnalytics />
                </ProtectedRoute>
              }
            />
            <Route
              path="organization/analytics"
              element={
                <ProtectedRoute allowedRoles={['organization', 'admin']}>
                  <OrganizationAnalytics />
                </ProtectedRoute>
              }
            />
            <Route
              path="admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            {/* Protected Universal Dashboard */}
            <Route
              path="dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;


