import { Dashboard, DirectionsCar, Logout, Person } from '@mui/icons-material';
import { AppBar, Avatar, Box, Container, IconButton, Toolbar, Typography } from '@mui/material';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider, createTheme, styled } from '@mui/material/styles';
import React, { useEffect } from 'react';
import { Navigate, Route, BrowserRouter as Router, Routes, useNavigate } from 'react-router-dom';
import NotificationPanel from './components/NotificationPanel.jsx';

import PrivateRoute from './components/PrivateRoute.jsx';
import { AuthProvider, useAuth } from './hooks/useAuth.jsx';
import AdminDashboardPage from './pages/AdminDashboardPage.jsx';
import DriverDashboard from './pages/DriverDashboard.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import UserDashboard from './pages/UserDashboard.jsx';

// -------------------- Theme --------------------
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#2E7D32', light: '#4CAF50', dark: '#1B5E20' },
    secondary: { main: '#FF6B35', light: '#FF8A65', dark: '#E65100' },
    background: { default: '#F5F7FA', paper: '#FFFFFF' },
    text: { primary: '#2C3E50', secondary: '#7F8C8D' },
    success: { main: '#27AE60' },
    warning: { main: '#F39C12' },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h3: { fontWeight: 700, fontSize: '2.5rem' },
    h4: { fontWeight: 600, fontSize: '2rem' },
    h5: { fontWeight: 600, fontSize: '1.5rem' },
    h6: { fontWeight: 600, fontSize: '1.25rem' },
  },
  shape: { borderRadius: 12 },
  shadows: [
    'none',
    '0px 4px 20px rgba(0, 0, 0, 0.05)',
    '0px 8px 30px rgba(0, 0, 0, 0.08)',
    '0px 12px 40px rgba(0, 0, 0, 0.1)',
    ...Array(21).fill('0px 12px 40px rgba(0, 0, 0, 0.1)')
  ],
});

// -------------------- Styled Components --------------------
const StyledAppBar = styled(AppBar)(({ theme }) => ({
  background: 'linear-gradient(135deg, #2E7D32 0%, #4CAF50 100%)',
  boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
  backdropFilter: 'blur(10px)',
}));

const UserInfo = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(2),
  padding: theme.spacing(1, 2),
  borderRadius: theme.shape.borderRadius,
  background: 'rgba(255, 255, 255, 0.1)',
  backdropFilter: 'blur(10px)',
  transition: 'all 0.3s ease',
  '&:hover': { background: 'rgba(255, 255, 255, 0.2)' },
}));

const LogoBox = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
  cursor: 'pointer',
  '& .logo-icon': { fontSize: '2rem', color: '#FFFFFF' },
}));

const MainContainer = styled(Container)(({ theme }) => ({
  marginTop: theme.spacing(4),
  marginBottom: theme.spacing(4),
  minHeight: 'calc(100vh - 100px)',
  animation: 'fadeIn 0.5s ease-in',
  '@keyframes fadeIn': {
    from: { opacity: 0, transform: 'translateY(20px)' },
    to: { opacity: 1, transform: 'translateY(0)' },
  },
}));

// -------------------- Navbar --------------------
const NavBar = () => {
  const { role, logout, user } = useAuth();
  const navigate = useNavigate();

  const getRoleIcon = () => {
    switch (role) {
      case 'ADMIN': return <Dashboard />;
      case 'DRIVER': return <DirectionsCar />;
      case 'USER': return <Person />;
      default: return <Person />;
    }
  };

  const getRoleColor = () => {
    switch (role) {
      case 'ADMIN': return '#E74C3C';
      case 'DRIVER': return '#3498DB';
      case 'USER': return '#27AE60';
      default: return '#95A5A6';
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return role ? (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <NotificationPanel />
      <UserInfo>
        <Avatar sx={{ bgcolor: getRoleColor(), width: 35, height: 35, boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
          {getRoleIcon()}
        </Avatar>
        <Box>
          <Typography variant="body2" sx={{ color: '#FFFFFF', fontWeight: 600 }}>
            {user?.name || user?.email?.split('@')[0] || 'User'}
          </Typography>
          <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
            {role}
          </Typography>
        </Box>
        <IconButton color="inherit" onClick={handleLogout}
          sx={{ ml: 1, '&:hover': { backgroundColor: 'rgba(255,255,255,0.2)' } }}>
          <Logout />
        </IconButton>
      </UserInfo>
    </Box>
  ) : null;
};

// -------------------- Auto Redirect --------------------
const AutoRedirect = () => {
  const { role } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (role === 'ADMIN') navigate('/admin-dashboard', { replace: true });
    else if (role === 'DRIVER') navigate('/driver-dashboard', { replace: true });
    else if (role === 'USER') navigate('/user-dashboard', { replace: true });
  }, [role, navigate]);

  if (!role) return <HomePage />;
  return null;
};

// -------------------- App Content --------------------
const AppContent = () => {
  const navigate = useNavigate();
  const { role } = useAuth();

  // ✅ Auto-refresh the current page every 15 seconds
  // Uses visibilitychange to pause polling when tab is hidden
  useEffect(() => {
    if (!role) return;

    let interval;

    const startPolling = () => {
      interval = setInterval(() => {
        // Force re-render of current route by navigating to same path
        // Each dashboard handles its own data fetching via useEffect
        navigate(window.location.pathname, { replace: true });
      }, 15000);
    };

    const stopPolling = () => {
      clearInterval(interval);
    };

    // Only poll when tab is visible
    const handleVisibility = () => {
      if (document.hidden) {
        stopPolling();
      } else {
        startPolling();
      }
    };

    startPolling();
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      stopPolling();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [role, navigate]);

  return (
    <>
      <CssBaseline />
      <StyledAppBar position="sticky">
        <Toolbar>
          <LogoBox sx={{ flexGrow: 1 }} onClick={() => navigate('/')}>
            <DirectionsCar className="logo-icon" />
            <Typography variant="h6" sx={{ fontWeight: 700, color: '#FFFFFF' }}>
              DMS Pro
            </Typography>
          </LogoBox>
          <NavBar />
        </Toolbar>
      </StyledAppBar>

      <MainContainer maxWidth="xl">
        <Routes>
          <Route path="/" element={<AutoRedirect />} />
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/admin-dashboard"
            element={
              <PrivateRoute allowedRoles={['ADMIN']}>
                <AdminDashboardPage />
              </PrivateRoute>
            }
          />
        <Route
          path="/driver-dashboard"
          element={
            <PrivateRoute allowedRoles={['DRIVER']}>
              <DriverDashboard key={window.location.pathname} />
            </PrivateRoute>
          }
        />
          <Route
            path="/user-dashboard"
            element={
              <PrivateRoute allowedRoles={['USER']}>
                <UserDashboard />
              </PrivateRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </MainContainer>
    </>
  );
};

const App = () => (
  <ThemeProvider theme={theme}>
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  </ThemeProvider>
);

export default App;