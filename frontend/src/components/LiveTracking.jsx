import { Alert, Box, Chip, CircularProgress, Paper, Typography } from '@mui/material';
import { GoogleMap, LoadScript, Marker } from '@react-google-maps/api';
import React, { useEffect, useRef, useState } from 'react';
import api from '../api/api.jsx';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

const mapContainerStyle = {
  width: '100%',
  height: '300px',
  borderRadius: '12px',
  overflow: 'hidden',
};

const LiveTracking = ({ tripId }) => {
  const [driverLocation, setDriverLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tripStatus, setTripStatus] = useState(null);
  const intervalRef = useRef(null);

  const fetchLiveLocation = async () => {
    try {
      const response = await api.get(`/api/trips/${tripId}/live-location`);
      setDriverLocation(response.data);
    } catch (error) {
      console.error('Failed to fetch live location');
    } finally {
      setLoading(false);
    }
  };

  const fetchTripStatus = async () => {
    try {
      const res = await api.get(`/api/trips/${tripId}/status`);
      setTripStatus(res.data.status);
    } catch {}
  };

  useEffect(() => {
    if (!tripId) return;
    fetchLiveLocation();
    fetchTripStatus();

    intervalRef.current = setInterval(async () => {
      await fetchTripStatus();
      await fetchLiveLocation();
    }, 5000);

    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [tripId]);

  useEffect(() => {
    if (tripStatus === 'COMPLETED' && intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  }, [tripStatus]);

  const hasLiveGps = driverLocation &&
    driverLocation.currentLat &&
    driverLocation.currentLng &&
    (driverLocation.currentLat !== 0 || driverLocation.currentLng !== 0);

  const mapCenter = hasLiveGps
    ? { lat: driverLocation.currentLat, lng: driverLocation.currentLng }
    : null;

  return (
    <Paper sx={{ p: 3, borderRadius: 2, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>

      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>Live Driver Location</Typography>
        {tripStatus === 'ONGOING' && (
          <Chip label="● Live" size="small"
            sx={{ backgroundColor: '#FFF3E0', color: '#E65100', fontWeight: 600 }} />
        )}
        {tripStatus === 'SCHEDULED' && (
          <Chip label="Not Started" size="small"
            sx={{ backgroundColor: '#E3F2FD', color: '#1565C0', fontWeight: 600 }} />
        )}
        {tripStatus === 'COMPLETED' && (
          <Chip label="Trip Ended" size="small" color="success" variant="outlined" />
        )}
      </Box>

      {/* Driver info row */}
      {driverLocation && (
        <Box sx={{ display: 'flex', gap: 3, mb: 2, flexWrap: 'wrap' }}>
          <Box>
            <Typography variant="caption" color="text.secondary">Driver</Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>{driverLocation.name}</Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">Driver Status</Typography>
            <Box>
              <Chip label={driverLocation.status} size="small" sx={{
                backgroundColor: driverLocation.status === 'ON_TRIP' ? '#FFF3E0' :
                  driverLocation.status === 'AVAILABLE' ? '#E8F5E9' : '#F5F5F5',
                color: driverLocation.status === 'ON_TRIP' ? '#E65100' :
                  driverLocation.status === 'AVAILABLE' ? '#2E7D32' : '#616161',
                fontWeight: 600, fontSize: '0.7rem'
              }} />
            </Box>
          </Box>
          {hasLiveGps && (
            <Box>
              <Typography variant="caption" color="text.secondary">Coordinates</Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, color: '#2E7D32' }}>
                {driverLocation.currentLat.toFixed(6)}, {driverLocation.currentLng.toFixed(6)}
              </Typography>
            </Box>
          )}
        </Box>
      )}

      {/* Map or loading/status message */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress size={28} />
        </Box>
      ) : hasLiveGps && mapCenter ? (
        <LoadScript googleMapsApiKey={MAPS_API_KEY}>
          <GoogleMap
            mapContainerStyle={mapContainerStyle}
            center={mapCenter}
            zoom={14}
            options={{
              disableDefaultUI: false,
              zoomControl: true,
              streetViewControl: false,
              mapTypeControl: false,
              fullscreenControl: true,
            }}
          >
            <Marker
              position={mapCenter}
              title={`Driver: ${driverLocation?.name}`}
            />
          </GoogleMap>
        </LoadScript>
      ) : (
        <>
          {/* Placeholder map box when no GPS */}
          <Box sx={{
            width: '100%', height: '200px', borderRadius: 2,
            backgroundColor: '#F1F8E9', border: '1px dashed #AED581',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexDirection: 'column', gap: 1
          }}>
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
              {tripStatus === 'SCHEDULED'
                ? '📍 Map will appear once the driver starts the trip'
                : '📍 No GPS data available'}
            </Typography>
          </Box>

          {tripStatus === 'SCHEDULED' && (
            <Alert severity="info" sx={{ mt: 2, borderRadius: 2 }}>
              Your trip is scheduled. Live map will appear once the driver starts the trip.
            </Alert>
          )}
        </>
      )}

      {tripStatus === 'COMPLETED' && (
        <Alert severity="success" sx={{ mt: 2, borderRadius: 2 }}>
          Trip completed. Location sharing has stopped.
        </Alert>
      )}
    </Paper>
  );
};

export default LiveTracking;