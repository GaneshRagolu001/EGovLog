import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';

import Login        from './pages/Login';
import Register     from './pages/Register';
import Home         from './pages/Home';
import Dashboard    from './pages/Dashboard';
import Logs         from './pages/Logs';
import LogDetail    from './pages/LogDetail';
import Servers      from './pages/Servers';
import Notifications from './pages/Notifications';
import Users        from './pages/Users';
import AuditLogs    from './pages/AuditLogs';
import Reports      from './pages/Reports';
import CreateLog from './pages/CreateLog';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Navigate to="/home" replace />} />

          <Route path="/home" element={<PrivateRoute><Home /></PrivateRoute>} />
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/logs" element={<PrivateRoute><Logs /></PrivateRoute>} />
          <Route path="/logs/:id" element={<PrivateRoute><LogDetail /></PrivateRoute>} />
          <Route path="/servers" element={<PrivateRoute><Servers /></PrivateRoute>} />
          <Route path="/notifications" element={<PrivateRoute><Notifications /></PrivateRoute>} />
          <Route path="/users" element={<PrivateRoute requiredRole="super_admin"><Users /></PrivateRoute>} />
          <Route path="/audit-logs" element={<PrivateRoute requiredRole="super_admin"><AuditLogs /></PrivateRoute>} />
          <Route path="/reports" element={<PrivateRoute><Reports /></PrivateRoute>} />
          <Route path="/logs/create" element={<PrivateRoute><CreateLog /></PrivateRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}