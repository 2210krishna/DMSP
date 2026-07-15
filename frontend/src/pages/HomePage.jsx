import React, { useEffect, useState } from 'react';
import {
  Box, Button, Container, Typography, Grid, Paper, Chip
} from '@mui/material';
import { styled, keyframes } from '@mui/material/styles';
import {
  DirectionsCar, AdminPanelSettings, Person, CheckCircle,
  ArrowForward, Shield, Speed, LocationOn, Notifications
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
console.log(import.meta.env.VITE_GOOGLE_MAPS_API_KEY);
// -------------------- Animations --------------------
const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(30px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const float = keyframes`
  0%, 100% { transform: translateY(0px); }
  50%       { transform: translateY(-10px); }
`;

const pulse = keyframes`
  0%, 100% { box-shadow: 0 0 0 0 rgba(76,175,80,0.4); }
  50%       { box-shadow: 0 0 0 16px rgba(76,175,80,0); }
`;

// -------------------- Styled Components --------------------
const HeroSection = styled(Box)(({ theme }) => ({
  minHeight: 'calc(100vh - 120px)',
  display: 'flex',
  alignItems: 'center',
  position: 'relative',
  overflow: 'hidden',
  '&::before': {
    content: '""',
    position: 'absolute',
    inset: 0,
    background: `
      radial-gradient(ellipse 80% 60% at 60% 40%, rgba(76,175,80,0.12) 0%, transparent 70%),
      radial-gradient(ellipse 50% 50% at 10% 80%, rgba(255,107,53,0.08) 0%, transparent 60%)
    `,
    pointerEvents: 'none',
  },
}));

const AnimatedBadge = styled(Chip)(({ theme }) => ({
  background: 'linear-gradient(90deg, rgba(46,125,50,0.12), rgba(76,175,80,0.2))',
  border: '1px solid rgba(76,175,80,0.4)',
  color: theme.palette.primary.main,
  fontWeight: 700,
  fontSize: '0.75rem',
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  marginBottom: theme.spacing(3),
  animation: `${fadeUp} 0.6s ease both`,
}));

const HeroTitle = styled(Typography)(({ theme }) => ({
  fontWeight: 800,
  fontSize: 'clamp(2.4rem, 5vw, 3.8rem)',
  lineHeight: 1.1,
  color: '#1A2332',
  letterSpacing: '-0.03em',
  animation: `${fadeUp} 0.7s 0.1s ease both`,
}));

const HeroSub = styled(Typography)(({ theme }) => ({
  fontSize: '1.15rem',
  color: '#5D6D7E',
  lineHeight: 1.8,
  maxWidth: 480,
  animation: `${fadeUp} 0.7s 0.2s ease both`,
}));

const PrimaryBtn = styled(Button)(({ theme }) => ({
  borderRadius: 14,
  padding: '14px 36px',
  fontSize: '1rem',
  fontWeight: 700,
  textTransform: 'none',
  background: 'linear-gradient(135deg, #2E7D32, #4CAF50)',
  boxShadow: '0 8px 24px rgba(46,125,50,0.35)',
  transition: 'all 0.3s ease',
  animation: `${fadeUp} 0.7s 0.3s ease both`,
  '&:hover': {
    transform: 'translateY(-3px)',
    boxShadow: '0 12px 32px rgba(46,125,50,0.45)',
  },
}));

const FloatingCard = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  borderRadius: 20,
  border: '1px solid rgba(0,0,0,0.06)',
  boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
  background: '#FFFFFF',
  transition: 'all 0.3s ease',
  height: '100%',
  '&:hover': {
    transform: 'translateY(-6px)',
    boxShadow: '0 16px 48px rgba(0,0,0,0.12)',
  },
}));

const IconCircle = styled(Box)(({ color }) => ({
  width: 56,
  height: 56,
  borderRadius: '50%',
  background: color || 'rgba(46,125,50,0.1)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: 16,
}));

const StatBox = styled(Box)(({ theme }) => ({
  textAlign: 'center',
  padding: theme.spacing(3, 2),
  borderRadius: 16,
  background: 'rgba(255,255,255,0.7)',
  border: '1px solid rgba(76,175,80,0.15)',
  backdropFilter: 'blur(8px)',
  animation: `${fadeUp} 0.7s 0.4s ease both`,
}));

const HeroVisual = styled(Box)(({ theme }) => ({
  position: 'relative',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  animation: `${fadeUp} 0.8s 0.2s ease both`,
}));

const BigIconRing = styled(Box)(({ theme }) => ({
  width: 280,
  height: 280,
  borderRadius: '50%',
  background: 'linear-gradient(135deg, rgba(46,125,50,0.08) 0%, rgba(76,175,80,0.18) 100%)',
  border: '2px solid rgba(76,175,80,0.2)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  position: 'relative',
  animation: `${float} 5s ease-in-out infinite`,
  '&::before': {
    content: '""',
    position: 'absolute',
    inset: -20,
    borderRadius: '50%',
    border: '1px dashed rgba(76,175,80,0.25)',
  },
}));

const OrbitDot = styled(Box)(({ top, left, delay }) => ({
  position: 'absolute',
  top: top,
  left: left,
  width: 48,
  height: 48,
  borderRadius: '50%',
  background: '#fff',
  boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  animation: `${float} 4s ${delay || '0s'} ease-in-out infinite`,
}));

// -------------------- Data --------------------
const features = [
  {
    icon: <Speed sx={{ color: '#2E7D32', fontSize: 28 }} />,
    bg: 'rgba(46,125,50,0.1)',
    title: 'Real-Time Tracking',
    desc: 'Monitor all drivers and vehicles live on the dashboard with instant status updates.',
  },
  {
    icon: <Shield sx={{ color: '#3498DB', fontSize: 28 }} />,
    bg: 'rgba(52,152,219,0.1)',
    title: 'Role-Based Access',
    desc: 'Secure, separate portals for Admins, Drivers, and Users with OTP authentication.',
  },
  {
    icon: <Notifications sx={{ color: '#FF6B35', fontSize: 28 }} />,
    bg: 'rgba(255,107,53,0.1)',
    title: 'Smart Alerts',
    desc: 'Automated notifications for assignments, arrivals, and important system events.',
  },
  {
    icon: <LocationOn sx={{ color: '#9B59B6', fontSize: 28 }} />,
    bg: 'rgba(155,89,182,0.1)',
    title: 'Route Management',
    desc: 'Plan, assign, and optimize driver routes with full history and analytics.',
  },
];

const roles = [
  { icon: <AdminPanelSettings />, color: '#E74C3C', bg: 'rgba(231,76,60,0.1)', label: 'Admin', desc: 'Full system control' },
  { icon: <DirectionsCar />, color: '#3498DB', bg: 'rgba(52,152,219,0.1)', label: 'Driver', desc: 'Manage your trips' },
  { icon: <Person />, color: '#27AE60', bg: 'rgba(39,174,96,0.1)', label: 'User', desc: 'Book & track rides' },
];

// -------------------- Component --------------------
const HomePage = () => {
  const navigate = useNavigate();

  return (
    <Box sx={{ background: '#F5F7FA', minHeight: '100vh' }}>

      {/* ── HERO ── */}
      <HeroSection>
        <Container maxWidth="lg">
          <Grid container spacing={6} alignItems="center">

            {/* Left */}
            <Grid item xs={12} md={6}>
              <AnimatedBadge label="🚗 Driver Management System" size="small" />

              <HeroTitle variant="h1">
                Manage Your Fleet{' '}
                <Box component="span" sx={{
                  background: 'linear-gradient(90deg, #2E7D32, #4CAF50)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}>
                  Smarter
                </Box>
              </HeroTitle>

              <HeroSub sx={{ mt: 3, mb: 4 }}>
                DMS Pro brings Admins, Drivers, and Users onto one seamless platform —
                with real-time tracking, OTP-secured logins, and instant route management.
              </HeroSub>

              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 5 }}>
                <PrimaryBtn
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForward />}
                  onClick={() => navigate('/login')}
                >
                  Get Started
                </PrimaryBtn>
              </Box>

              {/* Role pills */}
              <Box sx={{
                display: 'flex', gap: 2, flexWrap: 'wrap',
                animation: `${fadeUp} 0.7s 0.45s ease both`
              }}>
                {roles.map((r) => (
                  <Box key={r.label} sx={{
                    display: 'flex', alignItems: 'center', gap: 1,
                    px: 2, py: 1, borderRadius: 10,
                    background: r.bg,
                    border: `1px solid ${r.color}22`,
                  }}>
                    <Box sx={{ color: r.color, display: 'flex' }}>{r.icon}</Box>
                    <Box>
                      <Typography variant="caption" fontWeight={700} color={r.color} display="block" lineHeight={1.2}>
                        {r.label}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" fontSize="0.65rem">
                        {r.desc}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Grid>

            {/* Right: Visual */}
            <Grid item xs={12} md={6}>
              <HeroVisual>
                <BigIconRing>
                  <DirectionsCar sx={{ fontSize: 100, color: '#2E7D32', opacity: 0.85 }} />
                  <OrbitDot top="-18px" left="50%" delay="0s">
                    <AdminPanelSettings sx={{ color: '#E74C3C', fontSize: 22 }} />
                  </OrbitDot>
                  <OrbitDot top="50%" left="-18px" delay="0.8s">
                    <Person sx={{ color: '#27AE60', fontSize: 22 }} />
                  </OrbitDot>
                  <OrbitDot top="78%" left="72%" delay="1.4s">
                    <LocationOn sx={{ color: '#3498DB', fontSize: 22 }} />
                  </OrbitDot>
                </BigIconRing>
              </HeroVisual>

              {/* Stats */}
              <Grid container spacing={2} sx={{ mt: 4 }}>
                {[
                  { value: '100%', label: 'Uptime' },
                  { value: 'OTP', label: 'Secured Login' },
                  { value: '3', label: 'Role Portals' },
                ].map((s) => (
                  <Grid item xs={4} key={s.label}>
                    <StatBox>
                      <Typography variant="h5" fontWeight={800} color="primary.main">
                        {s.value}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {s.label}
                      </Typography>
                    </StatBox>
                  </Grid>
                ))}
              </Grid>
            </Grid>

          </Grid>
        </Container>
      </HeroSection>

      {/* ── FEATURES ── */}
      <Box sx={{ py: 10, background: '#FFFFFF' }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 7 }}>
            <Typography variant="h4" fontWeight={800} color="text.primary" gutterBottom>
              Everything you need
            </Typography>
            <Typography variant="body1" color="text.secondary" maxWidth={480} mx="auto">
              A complete toolkit to manage drivers, monitor fleets, and streamline operations.
            </Typography>
          </Box>

          <Grid container spacing={3}>
            {features.map((f, i) => (
              <Grid item xs={12} sm={6} md={3} key={i}>
                <FloatingCard elevation={0}>
                  <IconCircle color={f.bg}>
                    {f.icon}
                  </IconCircle>
                  <Typography variant="h6" fontWeight={700} gutterBottom>
                    {f.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" lineHeight={1.7}>
                    {f.desc}
                  </Typography>
                </FloatingCard>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* ── CTA BANNER ── */}
      <Box sx={{
        py: 10,
        background: 'linear-gradient(135deg, #1B5E20 0%, #2E7D32 50%, #4CAF50 100%)',
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: '-50%', right: '-10%',
          width: 400, height: 400,
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.05)',
        },
      }}>
        <Container maxWidth="md" sx={{ textAlign: 'center', position: 'relative' }}>
          <Typography variant="h4" fontWeight={800} color="#FFFFFF" gutterBottom>
            Ready to take control?
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.8)', mb: 5 }}>
            Login to your portal and manage operations effortlessly.
          </Typography>

          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap', mb: 4 }}>
            {roles.map((r) => (
              <Box key={r.label} sx={{
                display: 'flex', alignItems: 'center', gap: 1,
                px: 2.5, py: 1.2, borderRadius: 10,
                background: 'rgba(255,255,255,0.12)',
                border: '1px solid rgba(255,255,255,0.25)',
              }}>
                <CheckCircle sx={{ color: '#A5D6A7', fontSize: 16 }} />
                <Typography variant="body2" fontWeight={600} color="#FFFFFF">
                  {r.label} Portal
                </Typography>
              </Box>
            ))}
          </Box>

          <Button
            variant="contained"
            size="large"
            endIcon={<ArrowForward />}
            onClick={() => navigate('/login')}
            sx={{
              borderRadius: 14,
              px: 5, py: 1.8,
              fontWeight: 700,
              fontSize: '1rem',
              textTransform: 'none',
              background: '#FFFFFF',
              color: '#2E7D32',
              boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
              '&:hover': {
                background: '#F1F8E9',
                transform: 'translateY(-3px)',
                boxShadow: '0 12px 32px rgba(0,0,0,0.25)',
              },
              transition: 'all 0.3s ease',
            }}
          >
            Go to Login
          </Button>
        </Container>
      </Box>

    </Box>
  );
};

export default HomePage;