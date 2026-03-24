

import React, { useState, useEffect } from 'react';
import { 
  Container, Grid, Typography, Paper, Alert, CircularProgress, 
  Button, Box, Fade, Grow 
} from '@mui/material';
import { styled } from '@mui/material/styles';
import StatsCard from './StatsCard';
import DriverList from './DriverList';
import RegisterDriver from './RegisterDriver';
import { 
  People, LocalTaxi, DirectionsBus, AccessTime, 
  Add, Dashboard 
} from '@mui/icons-material';
import api from '../api/api.jsx';
import AdminTrips from "./AdminTrips";

// -------------------- Styled Components --------------------
const DashboardHeader = styled(Box)(({ theme }) => ({
  background: 'linear-gradient(135deg, #2E7D32 0%, #4CAF50 100%)',
  borderRadius: theme.spacing(3),
  padding: theme.spacing(4),
  marginBottom: theme.spacing(4),
  color: '#FFFFFF',
  boxShadow: '0 10px 40px rgba(46, 125, 50, 0.3)',
  position: 'relative',
  overflow: 'hidden',
  '&::after': {
    content: '""',
    position: 'absolute',
    top: '-50%',
    right: '-10%',
    width: '300px',
    height: '300px',
    borderRadius: '50%',
    background: 'rgba(255, 255, 255, 0.1)',
  }
}));

const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  borderRadius: theme.spacing(2),
  boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
  background: '#FFFFFF',
  transition: 'all 0.3s ease',
  '&:hover': {
    boxShadow: '0 12px 48px rgba(0,0,0,0.12)',
  }
}));

const ActionButton = styled(Button)(({ theme }) => ({
  borderRadius: theme.spacing(1.5),
  padding: theme.spacing(1.5, 3),
  textTransform: 'none',
  fontWeight: 600,
  boxShadow: '0 4px 12px rgba(46, 125, 50, 0.25)',
  transition: 'all 0.3s ease',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 8px 20px rgba(46, 125, 50, 0.35)',
  }
}));

const AdminDashboard = () => {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showRegisterDriver, setShowRegisterDriver] = useState(false);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/admin/stats');
      setStats(response.data);
    } catch {
      setError('Failed to fetch stats');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStats(); }, []);

  return (
    <Container maxWidth="xl">
      <Fade in={true} timeout={800}>
        <DashboardHeader>
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <Dashboard sx={{ fontSize: 40 }} />
              <Typography variant="h3" sx={{ fontWeight: 700 }}>
                Admin Dashboard
              </Typography>
            </Box>
            <Typography variant="h6" sx={{ opacity: 0.95 }}>
              Manage your fleet efficiently
            </Typography>
          </Box>
        </DashboardHeader>
      </Fade>

      {error && (
        <Fade in={true}>
          <Alert 
            severity="error" 
            sx={{ 
              mb: 3, 
              borderRadius: 2,
              boxShadow: '0 4px 12px rgba(231, 76, 60, 0.15)'
            }}
          >
            {error}
          </Alert>
        </Fade>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress size={60} thickness={4} />
        </Box>
      ) : (
        <>
          {/* Stats Cards */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {[
              { title: 'Total Drivers', value: stats.totalDrivers || 0, color: '#2E7D32', icon: <People /> },
              { title: 'Ongoing Drivers', value: stats.ongoingDrivers || 0, color: '#FF6B35', icon: <LocalTaxi /> },
              { title: 'Total Trips', value: stats.totalTrips || 0, color: '#3498DB', icon: <DirectionsBus /> },
              { title: 'This Week', value: stats.thisWeekTrips || 0, color: '#9B59B6', icon: <AccessTime /> }
            ].map((stat, index) => (
              <Grow in={true} timeout={800 + index * 200} key={stat.title}>
                <Grid item xs={12} sm={6} md={3}>
                  <StatsCard {...stat} />
                </Grid>
              </Grow>
            ))}
          </Grid>

          {/* Driver Management */}
          <Fade in={true} timeout={1200}>
            <StyledPaper sx={{ mb: 4 }}>
              <Box sx={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                mb: 3 
              }}>
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  Driver Management
                </Typography>
                <ActionButton
                  variant="contained"
                  startIcon={<Add />}
                  onClick={() => setShowRegisterDriver(true)}
                >
                  Add New Driver
                </ActionButton>
              </Box>
              <DriverList />
            </StyledPaper>
          </Fade>

          {/* Trips Section */}
          <Fade in={true} timeout={1400}>
            <Box>
              <AdminTrips />
            </Box>
          </Fade>

          <RegisterDriver 
            open={showRegisterDriver} 
            onClose={() => {
              setShowRegisterDriver(false);
              fetchStats();
            }} 
          />
        </>
      )}
    </Container>
  );
};

export default AdminDashboard;
