import {
  Add, EventSeat, InfoOutlined, LocationOn, Navigation,
  Person, Phone, Schedule, Straighten
} from '@mui/icons-material';
import {
  Alert, Box, Button, Chip, CircularProgress, Container,
  Dialog, DialogActions, DialogContent, DialogTitle,
  Fade, Grid, Grow, InputAdornment, MenuItem, Paper,
  Table, TableBody, TableCell, TableContainer, TableHead,
  TablePagination, TableRow, TextField, Tooltip, Typography
} from '@mui/material';
import { styled } from '@mui/material/styles';
import React, { useEffect, useRef, useState } from 'react';
import api from '../api/api';
import LiveTracking from '../components/LiveTracking';

const TN_DISTRICTS = [
  { name: "Chennai", lat: 13.0827, lng: 80.2707 },
  { name: "Coimbatore", lat: 11.0168, lng: 76.9558 },
  { name: "Madurai", lat: 9.9252, lng: 78.1198 },
  { name: "Tiruchirappalli", lat: 10.7905, lng: 78.7047 },
  { name: "Salem", lat: 11.6643, lng: 78.1460 },
  { name: "Tirunelveli", lat: 8.7139, lng: 77.7567 },
  { name: "Vellore", lat: 12.9165, lng: 79.1325 },
  { name: "Erode", lat: 11.3410, lng: 77.7172 },
  { name: "Thoothukudi", lat: 8.7642, lng: 78.1348 },
  { name: "Thanjavur", lat: 10.7870, lng: 79.1378 },
  { name: "Dindigul", lat: 10.3624, lng: 77.9695 },
  { name: "Tiruppur", lat: 11.1085, lng: 77.3411 },
  { name: "Ranipet", lat: 12.9331, lng: 79.3337 },
  { name: "Kancheepuram", lat: 12.8333, lng: 79.7000 },
  { name: "Tiruvannamalai", lat: 12.2253, lng: 79.0747 },
  { name: "Villupuram", lat: 11.9395, lng: 79.4942 },
  { name: "Cuddalore", lat: 11.7480, lng: 79.7714 },
  { name: "Nagapattinam", lat: 10.7672, lng: 79.8449 },
  { name: "Tiruvarur", lat: 10.7731, lng: 79.6364 },
  { name: "Pudukkottai", lat: 10.3797, lng: 78.8201 },
  { name: "Sivaganga", lat: 9.8477, lng: 78.4800 },
  { name: "Ramanathapuram", lat: 9.3639, lng: 78.8395 },
  { name: "Virudhunagar", lat: 9.5851, lng: 77.9624 },
  { name: "Theni", lat: 10.0105, lng: 77.4770 },
  { name: "Namakkal", lat: 11.2195, lng: 78.1673 },
  { name: "Krishnagiri", lat: 12.5186, lng: 78.2137 },
  { name: "Dharmapuri", lat: 12.1277, lng: 78.1582 },
  { name: "Kallakurichi", lat: 11.7380, lng: 78.9596 },
  { name: "Ariyalur", lat: 11.1422, lng: 79.0760 },
  { name: "Perambalur", lat: 11.2330, lng: 78.8814 },
  { name: "Karur", lat: 10.9601, lng: 78.0766 },
  { name: "Nilgiris", lat: 11.4916, lng: 76.7337 },
  { name: "Tenkasi", lat: 8.9596, lng: 77.3152 },
  { name: "Chengalpattu", lat: 12.6921, lng: 79.9750 },
  { name: "Tirupattur", lat: 12.4963, lng: 78.5631 },
  { name: "Mayiladuthurai", lat: 11.1035, lng: 79.6511 },
  { name: "Kanyakumari", lat: 8.0883, lng: 77.5385 },
  { name: "Tiruvallur", lat: 13.1434, lng: 79.9079 },
];

const calcDistance = (from, to) => {
  const f = TN_DISTRICTS.find(d => d.name === from);
  const t = TN_DISTRICTS.find(d => d.name === to);
  if (!f || !t) return 0;
  const toRad = x => (x * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(t.lat - f.lat);
  const dLon = toRad(t.lng - f.lng);
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(f.lat)) * Math.cos(toRad(t.lat)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
};

const minDateTime = () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  return tomorrow.toISOString().slice(0, 16);
};

const DashboardHeader = styled(Paper)(({ theme }) => ({
  background: 'linear-gradient(135deg, #27AE60 0%, #52C77E 100%)',
  color: '#FFFFFF', padding: theme.spacing(4),
  borderRadius: theme.spacing(3), marginBottom: theme.spacing(4),
  boxShadow: '0 10px 40px rgba(39, 174, 96, 0.3)',
  position: 'relative', overflow: 'hidden',
  '&::after': {
    content: '""', position: 'absolute',
    top: '-40%', right: '-8%', width: '250px', height: '250px',
    borderRadius: '50%', background: 'rgba(255, 255, 255, 0.1)',
  }
}));

const StyledTableContainer = styled(TableContainer)(({ theme }) => ({
  borderRadius: theme.spacing(2), boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
  '& .MuiTable-root': { minWidth: 650 },
  '& .MuiTableHead-root': {
    backgroundColor: '#F8F9FA',
    '& .MuiTableCell-head': {
      fontWeight: 600, color: theme.palette.text.primary,
      borderBottom: '2px solid #E0E0E0'
    }
  },
  '& .MuiTableBody-root .MuiTableRow-root': {
    transition: 'all 0.3s ease',
    '&:hover': { backgroundColor: '#F5F7FA', transform: 'scale(1.01)' }
  }
}));

const StatusChip = styled(Chip)(({ theme, status }) => {
  const getColor = () => {
    switch (status) {
      case 'ACCEPTED': return '#27AE60';
      case 'REJECTED': return '#E74C3C';
      case 'COMPLETED': return '#3498DB';
      default: return '#F39C12';
    }
  };
  return {
    backgroundColor: `${getColor()}15`,
    color: getColor(),
    fontWeight: 600,
    border: `1px solid ${getColor()}30`,
  };
});

const ActionButton = styled(Button)(({ theme }) => ({
  borderRadius: theme.spacing(1.5), textTransform: 'none', fontWeight: 600,
  padding: theme.spacing(1.5, 3), boxShadow: '0 4px 12px rgba(39, 174, 96, 0.25)',
  transition: 'all 0.3s ease',
  '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 8px 20px rgba(39, 174, 96, 0.35)' }
}));

const StyledDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialog-paper': { borderRadius: theme.spacing(2), padding: theme.spacing(2) }
}));

const StyledTextField = styled(TextField)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: theme.spacing(1.5), transition: 'all 0.3s ease',
    '&:hover': { boxShadow: '0 4px 12px rgba(39, 174, 96, 0.15)' },
    '&.Mui-focused': { boxShadow: '0 4px 20px rgba(39, 174, 96, 0.2)' }
  }
}));

const InfoCard = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3), borderRadius: theme.spacing(2),
  background: '#FFFFFF', boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
  transition: 'all 0.3s ease',
  '&:hover': { boxShadow: '0 8px 30px rgba(0,0,0,0.12)' }
}));

// ✅ Trip status chip colors
const getTripStatusChip = (status) => {
  switch (status) {
    case 'SCHEDULED': return { label: 'Scheduled', bg: '#E3F2FD', color: '#1565C0' };
    case 'ONGOING':   return { label: 'Ongoing',   bg: '#FFF3E0', color: '#E65100' };
    case 'COMPLETED': return { label: 'Completed', bg: '#E8F5E9', color: '#2E7D32' };
    default:          return { label: status,      bg: '#F5F5F5', color: '#616161' };
  }
};

const UserDashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // ✅ Tracking state — store tripId, tripStatus per booking
  const [trackingBookingId, setTrackingBookingId] = useState(null);
  const [trackingTripId, setTrackingTripId] = useState(null);

  // ✅ Map of bookingId → { tripId, tripStatus } for all accepted bookings
  const [tripInfoMap, setTripInfoMap] = useState({});
  const tripStatusIntervalRef = useRef(null);

  const [formData, setFormData] = useState({
    source: '', destination: '', seats: 20,
    requestedDateTime: '', contactPhone: ''
  });

  const autoDistance = formData.source && formData.destination
    ? calcDistance(formData.source, formData.destination) : null;

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/bookings/my');
      setBookings(response.data || []);
    } catch {
      setError('Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBookings(); }, []);

  // ✅ For every ACCEPTED booking, fetch trip info (tripId + status)
  // and keep refreshing every 10s so status updates automatically
  useEffect(() => {
    const acceptedBookings = bookings.filter(b => b.status === 'ACCEPTED');
    if (acceptedBookings.length === 0) return;

    const fetchAllTripInfo = async () => {
      const updates = {};
      await Promise.all(
        acceptedBookings.map(async (booking) => {
          try {
            const res = await api.get(`/api/bookings/${booking.id}/trip`);
            if (res.data.tripId) {
              updates[booking.id] = {
                tripId: res.data.tripId,
                tripStatus: res.data.status
              };
            }
          } catch {}
        })
      );
      setTripInfoMap(prev => ({ ...prev, ...updates }));
    };

    fetchAllTripInfo();
    tripStatusIntervalRef.current = setInterval(fetchAllTripInfo, 10000);
    return () => clearInterval(tripStatusIntervalRef.current);
  }, [bookings]);

  // ✅ Toggle tracking panel
  const handleTrack = async (bookingId) => {
    if (trackingBookingId === bookingId) {
      setTrackingBookingId(null);
      setTrackingTripId(null);
      return;
    }
    const info = tripInfoMap[bookingId];
    if (info?.tripId) {
      setTrackingBookingId(bookingId);
      setTrackingTripId(info.tripId);
    } else {
      // fallback — fetch on demand
      try {
        const res = await api.get(`/api/bookings/${bookingId}/trip`);
        if (res.data.tripId) {
          setTrackingBookingId(bookingId);
          setTrackingTripId(res.data.tripId);
          setTripInfoMap(prev => ({
            ...prev,
            [bookingId]: { tripId: res.data.tripId, tripStatus: res.data.status }
          }));
        } else {
          setError('Trip not yet assigned. Please check back later.');
        }
      } catch {
        setError('Failed to fetch trip details.');
      }
    }
  };

  const handleCreateBooking = async () => {
    if (!formData.source || !formData.destination) {
      setError('Source and Destination are required'); return;
    }
    if (formData.seats < 20 || formData.seats > 60) {
      setError('Seats must be between 20 and 60'); return;
    }
    if (!formData.requestedDateTime) {
      setError('Please select trip date and time'); return;
    }
    const selected = new Date(formData.requestedDateTime);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    if (selected < tomorrow) {
      setError('Trip must be scheduled for tomorrow or later'); return;
    }
    if (!formData.contactPhone || !/^[6-9]\d{9}$/.test(formData.contactPhone)) {
      setError('Enter a valid 10-digit contact phone number'); return;
    }
    try {
      setLoading(true);
      await api.post('/api/bookings', {
        ...formData,
        requestedDateTime: formData.requestedDateTime
      });
      setOpen(false);
      setFormData({ source: '', destination: '', seats: 20, requestedDateTime: '', contactPhone: '' });
      fetchBookings();
      setError('');
    } catch (error) {
      setError(error.response?.data?.message || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  const stats = {
    total: bookings.length,
    pending: bookings.filter(b => b.status === 'PENDING').length,
    accepted: bookings.filter(b => b.status === 'ACCEPTED').length,
    completed: bookings.filter(b => b.status === 'COMPLETED').length,
  };

  return (
    <Container maxWidth="lg">
      <Fade in={true} timeout={800}>
        <DashboardHeader elevation={0}>
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <Person sx={{ fontSize: 40 }} />
              <Typography variant="h4" sx={{ fontWeight: 700 }}>My Travel Dashboard</Typography>
            </Box>
            <Typography variant="h6" sx={{ opacity: 0.95 }}>
              Book and manage your bus trips easily
            </Typography>
          </Box>
        </DashboardHeader>
      </Fade>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          { label: 'Total Bookings', value: stats.total, color: '#3498DB' },
          { label: 'Pending', value: stats.pending, color: '#F39C12' },
          { label: 'Accepted', value: stats.accepted, color: '#27AE60' },
          { label: 'Completed', value: stats.completed, color: '#9B59B6' }
        ].map((stat, index) => (
          <Grow in={true} timeout={1000 + index * 100} key={stat.label}>
            <Grid item xs={6} sm={3}>
              <InfoCard>
                <Typography variant="h4" sx={{ fontWeight: 700, color: stat.color }}>{stat.value}</Typography>
                <Typography variant="body2" color="text.secondary">{stat.label}</Typography>
              </InfoCard>
            </Grid>
          </Grow>
        ))}
      </Grid>

      <Fade in={true} timeout={1200}>
        <Paper sx={{ p: 4, borderRadius: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h5" sx={{ fontWeight: 600 }}>My Bookings</Typography>
            <ActionButton variant="contained" startIcon={<Add />} onClick={() => setOpen(true)}>
              Book New Trip
            </ActionButton>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          <StyledTableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Booking ID</TableCell>
                  <TableCell>From</TableCell>
                  <TableCell>To</TableCell>
                  <TableCell align="center">Seats</TableCell>
                  <TableCell align="center">Distance</TableCell>
                  <TableCell>Trip Date & Time</TableCell>
                  <TableCell>Contact Phone</TableCell>
                  <TableCell>Booking Status</TableCell>
                  <TableCell>Trip Status</TableCell>
                  <TableCell>Rejection Reason</TableCell>
                  <TableCell>Track</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={11} align="center" sx={{ py: 8 }}>
                      <CircularProgress />
                    </TableCell>
                  </TableRow>
                ) : bookings.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={11} align="center" sx={{ py: 8 }}>
                      <Typography variant="body1" color="text.secondary">
                        No bookings found. Start by creating a new booking!
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  bookings
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((booking) => {
                      const tripInfo = tripInfoMap[booking.id];
                      const tripStatus = tripInfo?.tripStatus || null;
                      const tripChip = tripStatus ? getTripStatusChip(tripStatus) : null;
                      // ✅ Track button disabled when trip COMPLETED
                      const isCompleted = tripStatus === 'COMPLETED';

                      return (
                        <TableRow key={booking.id}>
                          <TableCell>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>#{booking.id}</Typography>
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <LocationOn fontSize="small" color="action" />{booking.source}
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Navigation fontSize="small" color="action" />{booking.destination}
                            </Box>
                          </TableCell>
                          <TableCell align="center">
                            <Chip icon={<EventSeat />} label={booking.seats} size="small"
                              sx={{ backgroundColor: '#F0F4F8' }} />
                          </TableCell>
                          <TableCell align="center">
                            <Chip icon={<Straighten fontSize="small" />}
                              label={booking.distance ? `${booking.distance} km` : '—'}
                              size="small" sx={{ backgroundColor: '#EBF5FB', color: '#2E86C1' }} />
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Schedule fontSize="small" color="action" />
                              {booking.requestedDateTime
                                ? new Date(booking.requestedDateTime).toLocaleString()
                                : '—'}
                            </Box>
                          </TableCell>
                          <TableCell>
                            {booking.contactPhone ? (
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <Phone fontSize="small" color="action" />
                                <a href={`tel:${booking.contactPhone}`}
                                  style={{ color: '#2E7D32', textDecoration: 'none', fontWeight: 500 }}>
                                  {booking.contactPhone}
                                </a>
                              </Box>
                            ) : '—'}
                          </TableCell>

                          {/* Booking status */}
                          <TableCell>
                            <StatusChip label={booking.status || 'PENDING'}
                              status={booking.status} size="small" />
                          </TableCell>

                          {/* ✅ Trip status — separate from booking status */}
                          <TableCell>
                            {tripChip ? (
                              <Chip label={tripChip.label} size="small"
                                sx={{ backgroundColor: tripChip.bg, color: tripChip.color, fontWeight: 600 }} />
                            ) : (
                              <Typography variant="body2" color="text.secondary">—</Typography>
                            )}
                          </TableCell>

                          <TableCell>
                            {booking.status === 'REJECTED' && booking.rejectionMessage ? (
                              <Tooltip title={booking.rejectionMessage} arrow>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: '#E74C3C', cursor: 'pointer' }}>
                                  <InfoOutlined fontSize="small" />
                                  <Typography variant="body2" sx={{
                                    maxWidth: 150, overflow: 'hidden',
                                    textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                                  }}>
                                    {booking.rejectionMessage}
                                  </Typography>
                                </Box>
                              </Tooltip>
                            ) : (
                              <Typography variant="body2" color="text.secondary">—</Typography>
                            )}
                          </TableCell>

                          {/* ✅ Track button — shown for ACCEPTED bookings, disabled when trip COMPLETED */}
                          <TableCell>
                            {booking.status === 'ACCEPTED' ? (
                              <Tooltip title={isCompleted ? 'Trip has been completed' : ''} arrow>
                                <span>
                                  <Button
                                    size="small"
                                    variant={trackingBookingId === booking.id ? 'contained' : 'outlined'}
                                    color={isCompleted ? 'inherit' : 'success'}
                                    disabled={isCompleted}
                                    onClick={() => handleTrack(booking.id)}
                                    sx={isCompleted ? { color: '#9E9E9E', borderColor: '#E0E0E0' } : {}}
                                  >
                                    {isCompleted
                                      ? 'Completed'
                                      : trackingBookingId === booking.id
                                        ? 'Hide'
                                        : 'Track'}
                                  </Button>
                                </span>
                              </Tooltip>
                            ) : (
                              <Typography variant="body2" color="text.secondary">—</Typography>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })
                )}
              </TableBody>
            </Table>
          </StyledTableContainer>

          <TablePagination rowsPerPageOptions={[5, 10, 25]} count={bookings.length}
            rowsPerPage={rowsPerPage} page={page}
            onPageChange={(e, newPage) => setPage(newPage)}
            onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value)); setPage(0); }}
            sx={{ borderTop: '1px solid #E0E0E0', mt: 2 }} />

          {/* ✅ Live tracking panel */}
          {trackingTripId && (
            <Box sx={{ mt: 4 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Live Driver Tracking
              </Typography>
              <LiveTracking tripId={trackingTripId} />
            </Box>
          )}
        </Paper>
      </Fade>

      <StyledDialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600, fontSize: '1.5rem' }}>Create New Booking</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <StyledTextField select fullWidth label="Source District" value={formData.source}
              onChange={(e) => setFormData({ ...formData, source: e.target.value, destination: '' })}
              InputProps={{ startAdornment: <InputAdornment position="start"><LocationOn color="action" /></InputAdornment> }}
              sx={{ mb: 3 }}>
              {TN_DISTRICTS.map(d => <MenuItem key={d.name} value={d.name}>{d.name}</MenuItem>)}
            </StyledTextField>

            <StyledTextField select fullWidth label="Destination District" value={formData.destination}
              onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
              disabled={!formData.source}
              InputProps={{ startAdornment: <InputAdornment position="start"><Navigation color="action" /></InputAdornment> }}
              sx={{ mb: 3 }}>
              {TN_DISTRICTS.filter(d => d.name !== formData.source).map(d =>
                <MenuItem key={d.name} value={d.name}>{d.name}</MenuItem>)}
            </StyledTextField>

            <StyledTextField fullWidth label="Distance (km) — Auto calculated"
              value={autoDistance !== null ? `${autoDistance} km` : ''}
              InputProps={{ readOnly: true, startAdornment: <InputAdornment position="start"><Straighten color="action" /></InputAdornment> }}
              sx={{ mb: 3 }} />

            <StyledTextField fullWidth label="Trip Date & Time" type="datetime-local"
              value={formData.requestedDateTime}
              onChange={(e) => setFormData({ ...formData, requestedDateTime: e.target.value })}
              inputProps={{ min: minDateTime() }}
              helperText="Trip must be scheduled from tomorrow onwards"
              InputProps={{ startAdornment: <InputAdornment position="start"><Schedule color="action" /></InputAdornment> }}
              InputLabelProps={{ shrink: true }}
              sx={{ mb: 3 }} />

            <StyledTextField fullWidth label="Your Contact Phone Number" type="tel"
              value={formData.contactPhone}
              onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
              inputProps={{ maxLength: 10 }}
              helperText="10-digit number — shown to driver and admin"
              InputProps={{ startAdornment: <InputAdornment position="start"><Phone color="action" /></InputAdornment> }}
              sx={{ mb: 3 }} />

            <StyledTextField fullWidth label="Number of Seats (20–60)" type="number"
              value={formData.seats}
              onChange={(e) => setFormData({ ...formData, seats: parseInt(e.target.value) })}
              error={formData.seats < 20 || formData.seats > 60}
              helperText={formData.seats < 20 || formData.seats > 60
                ? 'Seats must be between 20 and 60'
                : `${formData.seats} seats selected`}
              InputProps={{
                startAdornment: <InputAdornment position="start"><EventSeat color="action" /></InputAdornment>,
                inputProps: { min: 20, max: 60 }
              }} />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setOpen(false)} sx={{ borderRadius: 2 }}>Cancel</Button>
          <ActionButton onClick={handleCreateBooking} disabled={loading} variant="contained">
            {loading ? <CircularProgress size={24} color="inherit" /> : 'Confirm Booking'}
          </ActionButton>
        </DialogActions>
      </StyledDialog>
    </Container>
  );
};

export default UserDashboard;