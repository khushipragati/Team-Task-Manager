import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import EvaluatePage from "./pages/EvaluatePage";
import EvaluateDetailPage from "./pages/EvaluateDetailPage";
import AddPromptPage from "./pages/AddPromptPage";

function AppRoutes() {
  const { user } = useAuth();
  return (
    <BrowserRouter>
      {user && <Navbar />}
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <AuthPage />} />
        <Route path="/" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/evaluate" element={<ProtectedRoute><EvaluatePage /></ProtectedRoute>} />
        <Route path="/evaluate/:id" element={<ProtectedRoute><EvaluateDetailPage /></ProtectedRoute>} />
        <Route path="/prompts/new" element={<ProtectedRoute><AddPromptPage /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
