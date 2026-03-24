

import { Card, CardContent, Typography, Box } from '@mui/material';
import { styled } from '@mui/material/styles';
import { TrendingUp } from '@mui/icons-material';

const StyledCard = styled(Card)(({ color }) => ({
  background: '#FFFFFF',
  borderRadius: 16,
  padding: 8,
  position: 'relative',
  overflow: 'hidden',
  border: 'none',
  boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
  '&:hover': {
    transform: 'translateY(-8px)',
    boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
    '& .icon-wrapper': {
      transform: 'scale(1.1) rotate(5deg)',
    },
    '& .value-text': {
      transform: 'scale(1.05)',
    }
  },
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '4px',
    background: `linear-gradient(90deg, ${color}, ${color}dd)`,
  },
}));

const IconWrapper = styled(Box)(({ color }) => ({
  width: 64,
  height: 64,
  borderRadius: 16,
  background: `linear-gradient(135deg, ${color}22, ${color}44)`,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: 16,
  transition: 'all 0.4s ease',
  '& .MuiSvgIcon-root': {
    fontSize: 32,
    color: color,
  }
}));

const StatsCard = ({ title, value, color = '#2E7D32', icon }) => (
  <StyledCard color={color}>
    <CardContent sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <IconWrapper color={color} className="icon-wrapper">
            {icon}
          </IconWrapper>
          <Typography 
            variant="body2" 
            sx={{ 
              color: 'text.secondary',
              fontWeight: 500,
              mb: 1,
              textTransform: 'uppercase',
              letterSpacing: 0.5
            }}
          >
            {title}
          </Typography>
          <Typography 
            variant="h3" 
            className="value-text"
            sx={{ 
              fontWeight: 700,
              color: 'text.primary',
              transition: 'all 0.3s ease'
            }}
          >
            {value.toLocaleString()}
          </Typography>
        </Box>
        <TrendingUp sx={{ color: `${color}66`, fontSize: 20 }} />
      </Box>
    </CardContent>
  </StyledCard>
);

export default StatsCard;
