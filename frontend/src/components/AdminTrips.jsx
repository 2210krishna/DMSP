import React, { useEffect, useState } from "react";
import {
  Paper, Typography, ToggleButton, ToggleButtonGroup,
  Table, TableHead, TableRow, TableCell, TableBody,
  CircularProgress, Button, Box, Chip,
} from "@mui/material";
import { Dialog, DialogTitle, DialogContent, DialogActions, TextField } from "@mui/material";
import LiveTracking from "./LiveTracking";
import api from "../api/api";

const AdminTrips = () => {
  const [trips, setTrips] = useState([]);
  const [pendingBookings, setPendingBookings] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [openReject, setOpenReject] = useState(false);
  const [rejectBookingId, setRejectBookingId] = useState(null);
  const [rejectionMessage, setRejectionMessage] = useState("");

  const fetchTrips = async () => {
    try {
      setLoading(true);
      let url = "/api/admin/trips?page=0&size=20";
      if (filter !== "ALL") url += `&status=${filter}`;
      const res = await api.get(url);
      setTrips(res.data.content);
    } catch (error) { console.error("Error fetching trips:", error); }
    finally { setLoading(false); }
  };

  const fetchPendingBookings = async () => {
    try {
      const res = await api.get("/api/bookings/pending");
      setPendingBookings(res.data);
    } catch (error) { console.error("Error fetching bookings:", error); }
  };

  useEffect(() => { fetchTrips(); fetchPendingBookings(); }, [filter]);

  const acceptBooking = async (bookingId) => {
    try {
      await api.post(`/api/trips/accept/${bookingId}`);
      fetchTrips(); fetchPendingBookings();
    } catch (error) {
      alert(error.response?.data?.message || "Error accepting booking");
    }
  };

  const openRejectDialog = (bookingId) => {
    setRejectBookingId(bookingId); setRejectionMessage(""); setOpenReject(true);
  };

  const confirmReject = async () => {
    if (!rejectBookingId) return;
    try {
      await api.put(`/api/trips/reject/${rejectBookingId}`, null, { params: { message: rejectionMessage } });
      setOpenReject(false); setRejectBookingId(null); setRejectionMessage("");
      fetchTrips(); fetchPendingBookings();
    } catch (error) { console.error("Error rejecting booking:", error); }
  };

  const CallButton = ({ phone }) => phone ? (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
      <a href={`tel:${phone}`} style={{
        display: 'flex', alignItems: 'center', gap: 4,
        color: '#2E7D32', textDecoration: 'none', fontWeight: 500, fontSize: 13
      }}>
        📞 {phone}
      </a>
    </Box>
  ) : <span style={{ color: '#999' }}>—</span>;

  return (
    <Paper sx={{ p: 3, mt: 4 }}>

      {/* ===== PENDING BOOKINGS ===== */}
      <Typography variant="h5" gutterBottom>Pending Bookings</Typography>
      <Table sx={{ mb: 4 }}>
        <TableHead>
          <TableRow>
            <TableCell>ID</TableCell>
            <TableCell>Source</TableCell>
            <TableCell>Destination</TableCell>
            <TableCell>Distance</TableCell>
            <TableCell>Trip Date & Time</TableCell>
            <TableCell>Contact Phone</TableCell>
            <TableCell>Action</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {pendingBookings.map((booking) => (
            <TableRow key={booking.id}>
              <TableCell>{booking.id}</TableCell>
              <TableCell>{booking.source}</TableCell>
              <TableCell>{booking.destination}</TableCell>
              <TableCell>
                {booking.distance ? (
                  <Chip label={`${booking.distance} km`} size="small"
                    sx={{ backgroundColor: '#EBF5FB', color: '#2E86C1' }} />
                ) : '—'}
              </TableCell>
              <TableCell>
                {booking.requestedDateTime
                  ? new Date(booking.requestedDateTime).toLocaleString() : '—'}
              </TableCell>
              <TableCell><CallButton phone={booking.contactPhone} /></TableCell>
              <TableCell>
                <Button variant="contained" onClick={() => acceptBooking(booking.id)} sx={{ mr: 1 }}>
                  Accept
                </Button>
                <Button variant="outlined" color="error" onClick={() => openRejectDialog(booking.id)}>
                  Reject
                </Button>
              </TableCell>
            </TableRow>
          ))}
          {pendingBookings.length === 0 && (
            <TableRow>
              <TableCell colSpan={7} align="center" sx={{ py: 3, color: '#999' }}>
                No pending bookings
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {/* ===== TRIPS ===== */}
      <Typography variant="h5" gutterBottom>Trips</Typography>

      <ToggleButtonGroup value={filter} exclusive
        onChange={(e, value) => value && setFilter(value)} sx={{ mb: 3 }}>
        <ToggleButton value="ALL">All</ToggleButton>
        <ToggleButton value="SCHEDULED">Scheduled</ToggleButton>
        <ToggleButton value="ONGOING">Ongoing</ToggleButton>
        <ToggleButton value="COMPLETED">Completed</ToggleButton>
      </ToggleButtonGroup>

      {loading ? <CircularProgress /> : (
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Driver</TableCell>
              <TableCell>Source</TableCell>
              <TableCell>Destination</TableCell>
              <TableCell>Scheduled Time</TableCell>
              <TableCell>Passenger Phone</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {trips.map((trip) => (
              <React.Fragment key={trip.id}>
                <TableRow>
                  <TableCell>{trip.id}</TableCell>
                  <TableCell>{trip.driver?.name}</TableCell>
                  <TableCell>{trip.source}</TableCell>
                  <TableCell>{trip.destination}</TableCell>
                  <TableCell>
                    {trip.startTime ? new Date(trip.startTime).toLocaleString() : '—'}
                  </TableCell>
                  <TableCell><CallButton phone={trip.booking?.contactPhone} /></TableCell>
                  <TableCell>
                    <Chip label={trip.status} size="small" sx={{
                      backgroundColor:
                        trip.status === 'ONGOING' ? '#FFF3E0' :
                        trip.status === 'COMPLETED' ? '#E8F5E9' :
                        trip.status === 'SCHEDULED' ? '#E3F2FD' : '#F5F5F5',
                      color:
                        trip.status === 'ONGOING' ? '#E65100' :
                        trip.status === 'COMPLETED' ? '#2E7D32' :
                        trip.status === 'SCHEDULED' ? '#1565C0' : '#616161',
                      fontWeight: 600,
                    }} />
                  </TableCell>
                  <TableCell>
                    {trip.status === "ONGOING" ? (
                      <Button variant="outlined" size="small"
                        color={selectedTrip?.id === trip.id ? 'error' : 'primary'}
                        onClick={() => setSelectedTrip(
                          selectedTrip?.id === trip.id ? null : trip
                        )}>
                        {selectedTrip?.id === trip.id ? "Hide Map" : "Track on Map"}
                      </Button>
                    ) : (
                      <Typography variant="body2" color="text.secondary">—</Typography>
                    )}
                  </TableCell>
                </TableRow>

                {/* ✅ Map row — inline below the trip row when tracking */}
                {selectedTrip?.id === trip.id && trip.status === "ONGOING" && (
                  <TableRow>
                    <TableCell colSpan={8} sx={{ p: 2, backgroundColor: '#FAFAFA' }}>
                      <LiveTracking tripId={trip.id} />
                    </TableCell>
                  </TableRow>
                )}
              </React.Fragment>
            ))}
          </TableBody>
        </Table>
      )}

      {/* ===== REJECT DIALOG ===== */}
      <Dialog open={openReject} onClose={() => setOpenReject(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Reject Booking</DialogTitle>
        <DialogContent>
          <TextField fullWidth label="Rejection Reason" value={rejectionMessage}
            onChange={(e) => setRejectionMessage(e.target.value)}
            multiline rows={3} sx={{ mt: 1 }} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenReject(false)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={confirmReject}>
            Confirm Reject
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default AdminTrips;