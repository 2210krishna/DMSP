import { Box, Button, Chip, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TablePagination, TableRow, Typography } from '@mui/material';
import React, { useEffect, useState, useRef } from 'react';
import api from '../api/api.jsx';

const DriverTrips = () => {
  const [trips, setTrips] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [now, setNow] = useState(new Date());
  const locationIntervalRef = useRef(null);

  // ✅ Tick clock every 30s to re-evaluate start button
  useEffect(() => {
    const clock = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(clock);
  }, []);

  const fetchTrips = async () => {
    try {
      const response = await api.get('/api/drivers/my-trips');
      setTrips(response.data);
    } catch (error) { console.error('Failed to fetch trips'); }
  };

  useEffect(() => { fetchTrips(); }, []);

  // ✅ Auto-send GPS location every 10s when there is an ONGOING trip
  useEffect(() => {
    const hasOngoing = trips.some(t => t.status === 'ONGOING');

    if (hasOngoing && !locationIntervalRef.current) {
      const sendLocation = () => {
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition((pos) => {
            api.put('/api/drivers/location', null, {
              params: { lat: pos.coords.latitude, lng: pos.coords.longitude }
            }).catch(() => {});
          });
        }
      };
      sendLocation(); // send immediately on start
      locationIntervalRef.current = setInterval(sendLocation, 10000);
    }

    // ✅ Stop sending when no ongoing trip
    if (!hasOngoing && locationIntervalRef.current) {
      clearInterval(locationIntervalRef.current);
      locationIntervalRef.current = null;
    }

    return () => {};
  }, [trips]);

  // ✅ Cleanup on unmount
  useEffect(() => {
    return () => {
      if (locationIntervalRef.current) clearInterval(locationIntervalRef.current);
    };
  }, []);

  // ✅ Start button enabled only when current time >= scheduled time
  const canStart = (trip) => {
    if (!trip.startTime) return false;
    return new Date() >= new Date(trip.startTime);
  };

  const startTrip = async (id) => {
    try {
      await api.put(`/api/trips/${id}/start`);
      fetchTrips();
    } catch (error) {
      const msg = error.response?.data?.message || error.response?.data || "Cannot start trip";
      alert(msg);
    }
  };

  const completeTrip = async (id) => {
    try {
      await api.put(`/api/trips/${id}/complete`);
      fetchTrips();
    } catch (error) { console.error('Error completing trip:', error); }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'COMPLETED': return 'success';
      case 'ONGOING': return 'warning';
      case 'SCHEDULED': return 'info';
      default: return 'default';
    }
  };

  return (
    <Paper sx={{ p: 3 }}>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Source</TableCell>
              <TableCell>Destination</TableCell>
              <TableCell>Scheduled Time</TableCell>
              <TableCell>Passenger Phone</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {trips.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((trip) => (
              <TableRow key={trip.id}>
                <TableCell>{trip.id}</TableCell>
                <TableCell>{trip.source}</TableCell>
                <TableCell>{trip.destination}</TableCell>
                <TableCell>{trip.startTime ? new Date(trip.startTime).toLocaleString() : '—'}</TableCell>
                {/* ✅ Passenger contact phone with call link */}
                <TableCell>
                  {trip.booking?.contactPhone ? (
                    <a href={`tel:${trip.booking.contactPhone}`}
                      style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#2E7D32', textDecoration: 'none', fontWeight: 500 }}>
                      📞 {trip.booking.contactPhone}
                    </a>
                  ) : '—'}
                </TableCell>
                <TableCell>
                  <Chip label={trip.status} color={getStatusColor(trip.status)} size="small" />
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 1, flexDirection: 'column', alignItems: 'flex-start' }}>

                    {trip.status === 'SCHEDULED' && (
                      <>
                        <Button size="small" variant="contained" color="primary"
                          disabled={!canStart(trip)}
                          onClick={() => startTrip(trip.id)}>
                          Start
                        </Button>
                        {!canStart(trip) && (
                          <Typography variant="caption" color="text.secondary">
                            Available at {new Date(trip.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </Typography>
                        )}
                      </>
                    )}

                    {trip.status === 'ONGOING' && (
                      <>
                        <Chip label="● Live" size="small"
                          sx={{ backgroundColor: '#FFF3E0', color: '#E65100', fontWeight: 600,
                            animation: 'pulse 1.5s infinite',
                            '@keyframes pulse': { '0%': { opacity: 1 }, '50%': { opacity: 0.5 }, '100%': { opacity: 1 } }
                          }} />
                        <Button size="small" variant="contained" color="success" onClick={() => completeTrip(trip.id)}>
                          Complete
                        </Button>
                      </>
                    )}

                    {trip.status === 'COMPLETED' && (
                      <Chip label="Done" size="small" color="success" variant="outlined" />
                    )}
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination rowsPerPageOptions={[5, 10, 25]} component="div"
        count={trips.length} rowsPerPage={rowsPerPage} page={page}
        onPageChange={(e, newPage) => setPage(newPage)}
        onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value)); setPage(0); }} />
    </Paper>
  );
};

export default DriverTrips;