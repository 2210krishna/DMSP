import React, { useState, useEffect } from 'react';
import {
  Paper,
  Typography,
  Button,
  TextField,
  Box,
  CircularProgress,
  Alert
} from '@mui/material';
import api from '../api/api.jsx';

const UpdateLocation = () => {

  const [location, setLocation] = useState({ lat: '', lng: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [currentLocation, setCurrentLocation] = useState(null);

  // 📍 Get Browser Location
  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {

          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          setLocation({
            lat: lat.toString(),
            lng: lng.toString()
          });

          setCurrentLocation({ lat, lng });
        },
        () => {
          setMessage('Unable to get current location');
        }
      );
    }
  };

  // 🚀 Send to Backend
  const updateLocation = async () => {

    if (!location.lat || !location.lng) {
      setMessage('Please enter coordinates or use current location');
      return;
    }

    try {
      setLoading(true);
      setMessage('');

      await api.put('/api/drivers/location', null, {
        params: {
          lat: parseFloat(location.lat),
          lng: parseFloat(location.lng)
        }
      });

      setMessage('Location updated successfully!');
    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Failed to update location'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getCurrentLocation();
  }, []);

  return (
    <Paper sx={{ p: 4 }}>
      <Typography variant="h6" gutterBottom>
        Update My Location
      </Typography>

      {message && (
        <Alert
          severity={
            message.includes('successfully') ? 'success' : 'error'
          }
          sx={{ mb: 2 }}
        >
          {message}
        </Alert>
      )}

      <Button
        fullWidth
        variant="outlined"
        onClick={getCurrentLocation}
        sx={{ mb: 2 }}
      >
        Use Current Location
      </Button>

      <TextField
        fullWidth
        label="Latitude"
        value={location.lat}
        onChange={(e) =>
          setLocation({ ...location, lat: e.target.value })
        }
        sx={{ mb: 2 }}
      />

      <TextField
        fullWidth
        label="Longitude"
        value={location.lng}
        onChange={(e) =>
          setLocation({ ...location, lng: e.target.value })
        }
        sx={{ mb: 2 }}
      />

      <Button
        fullWidth
        variant="contained"
        onClick={updateLocation}
        disabled={loading}
        startIcon={loading ? <CircularProgress size={20} /> : null}
      >
        Update Location
      </Button>

      {currentLocation && (
        <Typography
          variant="body2"
          sx={{ mt: 2, textAlign: 'center' }}
        >
          Current: {currentLocation.lat.toFixed(6)},
          {currentLocation.lng.toFixed(6)}
        </Typography>
      )}
    </Paper>
  );
};

export default UpdateLocation;