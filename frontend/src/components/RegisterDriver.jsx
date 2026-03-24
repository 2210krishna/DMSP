import React, { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, Alert, CircularProgress, MenuItem
} from '@mui/material';
import { PersonAdd } from '@mui/icons-material';
import api from '../api/api.jsx';

const TN_DISTRICTS = [
  "Ariyalur", "Chennai", "Chengalpattu", "Coimbatore", "Cuddalore",
  "Dharmapuri", "Dindigul", "Erode", "Kallakurichi", "Kancheepuram",
  "Kanyakumari", "Karur", "Krishnagiri", "Madurai", "Mayiladuthurai",
  "Nagapattinam", "Namakkal", "Nilgiris", "Perambalur", "Pudukkottai",
  "Ramanathapuram", "Ranipet", "Salem", "Sivaganga", "Tenkasi",
  "Thanjavur", "Theni", "Tiruchirappalli", "Tirunelveli", "Tiruppur",
  "Tirupattur", "Tiruvallur", "Tiruvannamalai", "Tiruvarur",
  "Thoothukudi", "Vellore", "Villupuram", "Virudhunagar"
];

const friendlyError = (msg) => {
  if (!msg) return 'Registration failed. Please try again.';
  const m = msg.toLowerCase();
  if (m.includes('already registered') || m.includes('already exists')) return 'This phone number is already registered.';
  return 'Registration failed. Please check the details and try again.';
};

const RegisterDriver = ({ open, onClose }) => {
  const [formData, setFormData] = useState({
    phoneNumber: '', name: '', licenseNumber: '', location: ''
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const validate = () => {
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = 'Name is required';
    } else if (!/^[a-zA-Z\s]+$/.test(formData.name)) {
      errors.name = 'Name can only contain letters';
    } else if (formData.name.trim().length < 2 || formData.name.trim().length > 50) {
      errors.name = 'Name must be 2–50 characters';
    }

    if (!formData.phoneNumber) {
      errors.phoneNumber = 'Phone number is required';
    } else if (!/^[6-9]\d{9}$/.test(formData.phoneNumber)) {
      errors.phoneNumber = 'Enter a valid 10-digit Indian mobile number';
    }

    if (!formData.licenseNumber.trim()) {
      errors.licenseNumber = 'License number is required';
    } else if (formData.licenseNumber.trim().length < 5) {
      errors.licenseNumber = 'Enter a valid license number';
    }

    if (!formData.location) {
      errors.location = 'Please select a base location';
    }

    return errors;
  };

  const handleSubmit = async () => {
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    try {
      setLoading(true);
      await api.post('/api/admin/register-driver', null, { params: formData });
      onClose();
      setFormData({ phoneNumber: '', name: '', licenseNumber: '', location: '' });
      setFieldErrors({});
      setError('');
    } catch (err) {
      setError(friendlyError(err.response?.data?.message));
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field) => (e) => {
    setFormData({ ...formData, [field]: e.target.value });
    setFieldErrors({ ...fieldErrors, [field]: '' });
    setError('');
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Register New Driver</DialogTitle>
      <DialogContent>
        {error && <Alert severity="error" sx={{ mt: 2, mb: 1 }}>{error}</Alert>}

        <TextField
          fullWidth label="Phone Number"
          value={formData.phoneNumber}
          onChange={handleChange('phoneNumber')}
          error={!!fieldErrors.phoneNumber}
          helperText={fieldErrors.phoneNumber || '10-digit mobile number'}
          inputProps={{ maxLength: 10 }}
          sx={{ mt: 2 }}
        />
        <TextField
          fullWidth label="Full Name"
          value={formData.name}
          onChange={handleChange('name')}
          error={!!fieldErrors.name}
          helperText={fieldErrors.name || 'Letters only, 2–50 characters'}
          inputProps={{ maxLength: 50 }}
          sx={{ mt: 2 }}
        />
        <TextField
          fullWidth label="License Number"
          value={formData.licenseNumber}
          onChange={handleChange('licenseNumber')}
          error={!!fieldErrors.licenseNumber}
          helperText={fieldErrors.licenseNumber}
          inputProps={{ maxLength: 20 }}
          sx={{ mt: 2 }}
        />
        <TextField
          select fullWidth label="Base Location (District)"
          value={formData.location}
          onChange={handleChange('location')}
          error={!!fieldErrors.location}
          helperText={fieldErrors.location}
          sx={{ mt: 2 }}
        >
          {TN_DISTRICTS.map((district) => (
            <MenuItem key={district} value={district}>{district}</MenuItem>
          ))}
        </TextField>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          onClick={handleSubmit} variant="contained"
          startIcon={loading ? <CircularProgress size={20} /> : <PersonAdd />}
          disabled={loading}
        >
          Register Driver
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default RegisterDriver;