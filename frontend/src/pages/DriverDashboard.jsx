import React from 'react';
import DriverTrips from '../components/DriverTrips';
import UpdateLocation from '../components/UpdateLocation';
import {
  Paper, Typography, Box, Fade, Grow, Grid
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { DirectionsCar, MyLocation, Assignment } from '@mui/icons-material';

const HeaderSection = styled(Paper)(({ theme }) => ({
  background: 'linear-gradient(135deg, #2E7D32 0%, #4CAF50 100%)',
  color: '#FFFFFF',
  padding: theme.spacing(3),
  borderRadius: theme.spacing(3),
  marginBottom: theme.spacing(3),
  boxShadow: '0 10px 40px rgba(46, 125, 50, 0.3)',
  position: 'relative',
  overflow: 'hidden',
  '&::after': {
    content: '""',
    position: 'absolute',
    top: '-30%', right: '-5%',
    width: '180px', height: '180px',
    borderRadius: '50%',
    background: 'rgba(255, 255, 255, 0.1)',
  }
}));

const ContentPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2),
  borderRadius: theme.spacing(2),
  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
  transition: 'all 0.3s ease',
  height: '100%',
  '&:hover': { boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }
}));

const SectionTitle = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
  marginBottom: theme.spacing(1.5),
  paddingBottom: theme.spacing(1),
  borderBottom: '1px solid #F0F0F0',
}));

const DriverDashboard = () => {
  return (
    <Box sx={{
      width: '100%',
      minHeight: '100vh',
      pt: 3, pb: 3, px: 3,
      boxSizing: 'border-box'
    }}>

      {/* Header — full width */}
      <Fade in={true} timeout={800}>
        <HeaderSection elevation={0}>
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 0.5 }}>
              <DirectionsCar sx={{ fontSize: 36 }} />
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                Driver Dashboard
              </Typography>
            </Box>
            <Typography variant="body1" sx={{ opacity: 0.9 }}>
              Manage your trips and update your location
            </Typography>
          </Box>
        </HeaderSection>
      </Fade>

      {/* Body — flex row, no Grid, full width */}
      <Box sx={{
        display: 'flex',
        gap: 2,
        alignItems: 'flex-start',
        width: '100%',
      }}>

        {/* My Trips — takes all remaining space */}
        <Grow in={true} timeout={1000}>
          <ContentPaper sx={{ flex: 1, minWidth: 0 }}>
            <SectionTitle>
              <Assignment sx={{ fontSize: 22, color: '#2E7D32' }} />
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                My Trips
              </Typography>
            </SectionTitle>
            <DriverTrips />
          </ContentPaper>
        </Grow>

        {/* Update Location — fixed 280px, never grows */}
        <Grow in={true} timeout={1200}>
          <ContentPaper sx={{ width: 280, flexShrink: 0 }}>
            <SectionTitle>
              <MyLocation sx={{ fontSize: 20, color: '#2E7D32' }} />
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                Update Location
              </Typography>
            </SectionTitle>
            <UpdateLocation />
          </ContentPaper>
        </Grow>

      </Box>
    </Box>
  );
};

export default DriverDashboard;