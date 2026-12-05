import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import DashboardLayout from './layouts/DashboardLayout';
import AIPracticePage from './pages/AIPracticePage';
import AssessmentsPage from './pages/AssessmentsPage';
import AssessmentResultPage from './pages/AssessmentResultPage';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import ProfilePage from './pages/ProfilePage';
import ProgressPage from './pages/ProgressPage';
import RegisterPage from './pages/RegisterPage';
import RoadmapPage from './pages/RoadmapPage';
import SkillAnalysisPage from './pages/SkillAnalysisPage';
import TakeAssessmentPage from './pages/TakeAssessmentPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<DashboardLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="assessments" element={<AssessmentsPage />} />
              <Route path="assessments/:id" element={<TakeAssessmentPage />} />
              <Route path="results/:id" element={<AssessmentResultPage />} />
              <Route path="skill-analysis" element={<SkillAnalysisPage />} />
              <Route path="roadmap" element={<RoadmapPage />} />
              <Route path="ai-practice" element={<AIPracticePage />} />
              <Route path="progress" element={<ProgressPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
