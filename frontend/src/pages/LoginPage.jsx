import React, { useState, useCallback } from 'react';
import {
  Alert, Box, Button, CircularProgress, Container, Paper, Tab, Tabs,
  TextField, Typography, InputAdornment, Divider, Fade, Slide,
  Snackbar, Dialog, DialogTitle, DialogContent, DialogActions,
  IconButton
} from '@mui/material';
import { styled } from '@mui/material/styles';
import {
  Phone, Email, Lock, Person, DirectionsCar,
  AdminPanelSettings, PersonAdd, Sms, ArrowBack, CheckCircle,
  Visibility, VisibilityOff
} from '@mui/icons-material';
import { useAuth } from '../hooks/useAuth.jsx';
import { useNavigate } from 'react-router-dom';
import api from '../api/api.jsx';

const LoginContainer = styled(Container)(({ theme }) => ({
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  minHeight: 'calc(100vh - 120px)',
}));

const LoginPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(5),
  borderRadius: theme.spacing(3),
  boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
  background: 'linear-gradient(145deg, #FFFFFF 0%, #F8F9FA 100%)',
  maxWidth: 500, width: '100%',
  position: 'relative', overflow: 'hidden',
  '&::before': {
    content: '""', position: 'absolute',
    top: 0, left: 0, right: 0, height: '5px',
    background: 'linear-gradient(90deg, #2E7D32, #4CAF50, #FF6B35)',
  },
}));

const StyledTabs = styled(Tabs)(({ theme }) => ({
  marginBottom: theme.spacing(3),
  '& .MuiTab-root': {
    minHeight: 60, textTransform: 'none',
    fontSize: '1rem', fontWeight: 600,
    transition: 'all 0.3s ease',
    '&:hover': { backgroundColor: 'rgba(46, 125, 50, 0.04)' },
  },
  '& .MuiTabs-indicator': {
    height: 3, borderRadius: '3px 3px 0 0',
    background: 'linear-gradient(90deg, #2E7D32, #4CAF50)',
  },
}));

const StyledTextField = styled(TextField)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: theme.spacing(1.5),
    transition: 'all 0.3s ease',
    '&:hover': { boxShadow: '0 4px 12px rgba(46, 125, 50, 0.15)' },
    '&.Mui-focused': { boxShadow: '0 4px 20px rgba(46, 125, 50, 0.2)' },
  },
}));

const ActionButton = styled(Button)(({ theme }) => ({
  borderRadius: theme.spacing(1.5),
  padding: theme.spacing(1.5),
  fontSize: '1rem', fontWeight: 600,
  textTransform: 'none',
  transition: 'all 0.3s ease',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 8px 20px rgba(46, 125, 50, 0.25)',
  },
}));

const RoleCard = styled(Box)(({ theme, selected }) => ({
  padding: theme.spacing(2),
  borderRadius: theme.spacing(1.5),
  border: `2px solid ${selected ? theme.palette.primary.main : '#E0E0E0'}`,
  background: selected ? 'rgba(46, 125, 50, 0.05)' : '#FFFFFF',
  cursor: 'pointer', transition: 'all 0.3s ease', textAlign: 'center',
  '&:hover': {
    borderColor: theme.palette.primary.main,
    boxShadow: '0 4px 15px rgba(46, 125, 50, 0.15)',
    transform: 'translateY(-2px)',
  },
  '& .role-icon': {
    fontSize: '2.5rem',
    color: selected ? theme.palette.primary.main : '#95A5A6',
    marginBottom: theme.spacing(1),
  },
}));

const friendlyError = (msg) => {
  if (!msg) return 'Something went wrong. Please try again.';
  const m = msg.toLowerCase();
  if (m.includes('user not found') || m.includes('not found')) return 'No account found with these details.';
  if (m.includes('invalid credentials') || m.includes('invalid otp')) return 'Incorrect details. Please try again.';
  if (m.includes('already exists') || m.includes('already registered')) return 'An account with this information already exists.';
  if (m.includes('otp expired')) return 'OTP has expired. Please request a new one.';
  if (m.includes('no available drivers') || m.includes('no suitable')) return 'No drivers available right now. Try again shortly.';
  if (m.includes('role mismatch')) return 'This phone number is not registered for the selected role.';
  if (m.includes('email')) return 'Please enter a valid email address.';
  return 'Something went wrong. Please try again.';
};

const LoginPage = () => {
  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [selectedRole, setSelectedRole] = useState('driver');
  const [otpSent, setOtpSent] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotStep, setForgotStep] = useState('email');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState('');

  // ✅ Eye icon state
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: '', email: '', password: '', phoneNumber: '', otp: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});

  const { login, registerUser, requestOtp, verifyOtp } = useAuth();
  const navigate = useNavigate();

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setFieldErrors({ ...fieldErrors, [e.target.name]: '' });
    setError('');
  };

  const validateName = (name) => {
    if (!name.trim()) return 'Name is required';
    if (name.trim().length < 2) return 'Name must be at least 2 characters';
    if (name.trim().length > 50) return 'Name must be under 50 characters';
    if (!/^[a-zA-Z\s]+$/.test(name)) return 'Name can only contain letters';
    return '';
  };

  const validateEmail = (email) => {
    if (!email) return 'Email is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Enter a valid email address';
    return '';
  };

  const validatePassword = (password) => {
    if (!password) return 'Password is required';
    if (password.length < 6) return 'Password must be at least 6 characters';
    if (password.length > 50) return 'Password is too long';
    return '';
  };

  const validatePhone = (phone) => {
    if (!phone) return 'Phone number is required';
    if (!/^[6-9]\d{9}$/.test(phone)) return 'Enter a valid 10-digit Indian mobile number';
    return '';
  };

  // ============ USER LOGIN ============
  const handleUserLogin = async () => {
    const emailErr = validateEmail(formData.email);
    const passErr = validatePassword(formData.password);
    if (emailErr || passErr) { setFieldErrors({ email: emailErr, password: passErr }); return; }
    setLoading(true);
    const result = await login(formData.email, formData.password);
    setLoading(false);
    if (!result.success) setError(friendlyError(result.message));
    else navigate('/user-dashboard');
  };

  // ============ USER REGISTER ============
  const handleUserRegister = async () => {
    const nameErr = validateName(formData.name);
    const emailErr = validateEmail(formData.email);
    const passErr = validatePassword(formData.password);
    if (nameErr || emailErr || passErr) { setFieldErrors({ name: nameErr, email: emailErr, password: passErr }); return; }
    setLoading(true);
    const result = await registerUser(formData.name, formData.email, formData.password);
    setLoading(false);
    if (!result.success) {
      setError(friendlyError(result.message));
    } else {
      setError('');
      setIsRegistering(false);
      setFormData({ ...formData, name: '' });
      showSnackbar('Account created! Please sign in.', 'success');
    }
  };

  // ============ OTP REQUEST ============
  const handleOtpRequest = async () => {
    const phoneErr = validatePhone(formData.phoneNumber);
    if (phoneErr) { setFieldErrors({ phoneNumber: phoneErr }); return; }
    setLoading(true);
    const result = await requestOtp(formData.phoneNumber, selectedRole.toUpperCase());
    setLoading(false);
    if (!result.success) {
      setError(friendlyError(result.message));
    } else {
      setError('');
      setOtpSent(true);
      showSnackbar('OTP sent to your phone successfully!', 'success');
    }
  };

  // ============ OTP VERIFY ============
  const handleOtpVerify = async () => {
    if (!formData.otp || formData.otp.length !== 6) { setFieldErrors({ otp: 'Enter the 6-digit OTP' }); return; }
    setLoading(true);
    const result = await verifyOtp(formData.phoneNumber, formData.otp);
    setLoading(false);
    if (!result.success) {
      setError(friendlyError(result.message));
    } else {
      const role = localStorage.getItem('role');
      const expectedRole = selectedRole.toUpperCase();
      if (role !== expectedRole) {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        setError(selectedRole === 'admin'
          ? 'This phone number is registered as a Driver, not an Admin.'
          : 'This phone number is registered as an Admin, not a Driver.');
        return;
      }
      if (role === 'ADMIN') navigate('/admin-dashboard');
      else if (role === 'DRIVER') navigate('/driver-dashboard');
      else navigate('/login');
    }
  };

  // ============ FORGOT PASSWORD ============
  const handleForgotRequest = async () => {
    const emailErr = validateEmail(forgotEmail);
    if (emailErr) { setForgotError(emailErr); return; }
    setForgotLoading(true);
    try {
      await api.post('/auth/forgot-password', null, { params: { email: forgotEmail } });
      setForgotStep('reset');
      setForgotError('');
      showSnackbar('Reset token sent to your email!', 'success');
    } catch (err) {
      setForgotError(friendlyError(err.response?.data?.message));
    } finally {
      setForgotLoading(false);
    }
  };

  const handleForgotReset = async () => {
    if (!resetToken) { setForgotError('Reset token is required'); return; }
    const passErr = validatePassword(newPassword);
    if (passErr) { setForgotError(passErr); return; }
    setForgotLoading(true);
    try {
      await api.post('/auth/reset-password', null, { params: { token: resetToken, newPassword } });
      setForgotOpen(false);
      setForgotStep('email');
      setForgotEmail('');
      setResetToken('');
      setNewPassword('');
      showSnackbar('Password reset successfully! Please sign in.', 'success');
    } catch (err) {
      setForgotError(friendlyError(err.response?.data?.message));
    } finally {
      setForgotLoading(false);
    }
  };

  // ✅ Eye icon toggle helper
  const EyeToggle = ({ show, onToggle }) => (
    <InputAdornment position="end">
      <IconButton onClick={onToggle} edge="end" size="small" tabIndex={-1}>
        {show ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
      </IconButton>
    </InputAdornment>
  );

  return (
    <LoginContainer>
      <Slide direction="up" in={true} timeout={500}>
        <LoginPaper elevation={0}>

          <Box sx={{ mb: 1 }}>
            <Button startIcon={<ArrowBack />} onClick={() => navigate('/')}
              sx={{ textTransform: 'none', color: 'text.secondary', fontWeight: 500, borderRadius: 2, px: 1, '&:hover': { background: 'rgba(46,125,50,0.06)' } }}>
              Back to Home
            </Button>
          </Box>

          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <DirectionsCar sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
            <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 1 }}>
              Welcome to DMS Pro
            </Typography>
            <Typography variant="body2" color="text.secondary">Driver Management System</Typography>
          </Box>

          <StyledTabs value={tab} onChange={(e, v) => { setTab(v); setError(''); setFieldErrors({}); }} centered>
            <Tab icon={<Person />} label="User Portal" />
            <Tab icon={<DirectionsCar />} label="Driver/Admin" />
          </StyledTabs>

          <Fade in={!!error}>
            <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }} onClose={() => setError('')}>{error}</Alert>
          </Fade>

          {/* ===== USER TAB ===== */}
          {tab === 0 && (
            <Fade in={tab === 0}>
              <Box>
                {!isRegistering ? (
                  <>
                    <StyledTextField
                      fullWidth label="Email Address" name="email" type="email"
                      value={formData.email} onChange={handleInputChange}
                      error={!!fieldErrors.email} helperText={fieldErrors.email}
                      // ✅ Enter key on email moves to password field
                      onKeyDown={(e) => e.key === 'Enter' && document.getElementById('login-password')?.focus()}
                      InputProps={{ startAdornment: <InputAdornment position="start"><Email color="action" /></InputAdornment> }}
                      sx={{ mb: 3 }}
                    />
                    <StyledTextField
                      id="login-password"
                      fullWidth label="Password"
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password} onChange={handleInputChange}
                      error={!!fieldErrors.password} helperText={fieldErrors.password}
                      // ✅ Enter key triggers login
                      onKeyDown={(e) => e.key === 'Enter' && handleUserLogin()}
                      InputProps={{
                        startAdornment: <InputAdornment position="start"><Lock color="action" /></InputAdornment>,
                        endAdornment: <EyeToggle show={showPassword} onToggle={() => setShowPassword(p => !p)} />
                      }}
                      sx={{ mb: 1 }}
                    />
                    <Box sx={{ textAlign: 'right', mb: 3 }}>
                      <Button size="small"
                        onClick={() => { setForgotOpen(true); setForgotStep('email'); setForgotError(''); }}
                        sx={{ textTransform: 'none', color: 'primary.main', fontWeight: 500 }}>
                        Forgot Password?
                      </Button>
                    </Box>
                    <ActionButton fullWidth variant="contained" onClick={handleUserLogin} disabled={loading} size="large">
                      {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
                    </ActionButton>
                    <Divider sx={{ my: 3 }}>OR</Divider>
                    <ActionButton fullWidth variant="outlined"
                      onClick={() => { setIsRegistering(true); setFieldErrors({}); }}
                      startIcon={<PersonAdd />} size="large">
                      Create New Account
                    </ActionButton>
                  </>
                ) : (
                  <>
                    <StyledTextField
                      fullWidth label="Full Name" name="name"
                      value={formData.name} onChange={handleInputChange}
                      error={!!fieldErrors.name} helperText={fieldErrors.name || 'Letters only, 2–50 characters'}
                      inputProps={{ maxLength: 50 }}
                      onKeyDown={(e) => e.key === 'Enter' && document.getElementById('reg-email')?.focus()}
                      InputProps={{ startAdornment: <InputAdornment position="start"><Person color="action" /></InputAdornment> }}
                      sx={{ mb: 2 }}
                    />
                    <StyledTextField
                      id="reg-email"
                      fullWidth label="Email Address" name="email" type="email"
                      value={formData.email} onChange={handleInputChange}
                      error={!!fieldErrors.email} helperText={fieldErrors.email}
                      onKeyDown={(e) => e.key === 'Enter' && document.getElementById('reg-password')?.focus()}
                      InputProps={{ startAdornment: <InputAdornment position="start"><Email color="action" /></InputAdornment> }}
                      sx={{ mb: 2 }}
                    />
                    <StyledTextField
                      id="reg-password"
                      fullWidth label="Password"
                      type={showRegPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password} onChange={handleInputChange}
                      error={!!fieldErrors.password} helperText={fieldErrors.password || 'At least 6 characters'}
                      inputProps={{ maxLength: 50 }}
                      // ✅ Enter triggers register
                      onKeyDown={(e) => e.key === 'Enter' && handleUserRegister()}
                      InputProps={{
                        startAdornment: <InputAdornment position="start"><Lock color="action" /></InputAdornment>,
                        endAdornment: <EyeToggle show={showRegPassword} onToggle={() => setShowRegPassword(p => !p)} />
                      }}
                      sx={{ mb: 3 }}
                    />
                    <Box sx={{ display: 'flex', gap: 2 }}>
                      <ActionButton fullWidth variant="outlined" onClick={() => { setIsRegistering(false); setFieldErrors({}); }}>
                        Back to Login
                      </ActionButton>
                      <ActionButton fullWidth variant="contained" onClick={handleUserRegister} disabled={loading}>
                        {loading ? <CircularProgress size={24} color="inherit" /> : 'Register'}
                      </ActionButton>
                    </Box>
                  </>
                )}
              </Box>
            </Fade>
          )}

          {/* ===== DRIVER/ADMIN TAB ===== */}
          {tab === 1 && (
            <Fade in={tab === 1}>
              <Box>
                <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>Select Your Role:</Typography>
                <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                  <RoleCard selected={selectedRole === 'driver'} onClick={() => setSelectedRole('driver')} sx={{ flex: 1 }}>
                    <DirectionsCar className="role-icon" />
                    <Typography variant="body1" fontWeight={600}>Driver</Typography>
                  </RoleCard>
                  <RoleCard selected={selectedRole === 'admin'} onClick={() => setSelectedRole('admin')} sx={{ flex: 1 }}>
                    <AdminPanelSettings className="role-icon" />
                    <Typography variant="body1" fontWeight={600}>Admin</Typography>
                  </RoleCard>
                </Box>

                <StyledTextField
                  fullWidth label="Phone Number" name="phoneNumber"
                  value={formData.phoneNumber} onChange={handleInputChange}
                  error={!!fieldErrors.phoneNumber} helperText={fieldErrors.phoneNumber || '10-digit mobile number'}
                  inputProps={{ maxLength: 10 }}
                  placeholder="9876543210"
                  // ✅ Enter sends OTP or verifies
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      if (!otpSent) handleOtpRequest();
                    }
                  }}
                  InputProps={{ startAdornment: <InputAdornment position="start"><Phone color="action" /></InputAdornment> }}
                  sx={{ mb: 2 }}
                />

                {!otpSent && (
                  <ActionButton fullWidth variant="contained" onClick={handleOtpRequest}
                    disabled={loading || !formData.phoneNumber} startIcon={<Sms />} size="large">
                    {loading ? <CircularProgress size={24} color="inherit" /> : 'Send OTP'}
                  </ActionButton>
                )}

                {otpSent && (
                  <Fade in={true}>
                    <Box sx={{ mt: 3 }}>
                      <Box sx={{
                        display: 'flex', alignItems: 'center', gap: 1,
                        backgroundColor: '#E8F5E9', borderRadius: 2,
                        px: 2, py: 1.5, mb: 2, border: '1px solid #A5D6A7'
                      }}>
                        <CheckCircle sx={{ color: '#2E7D32', fontSize: 20 }} />
                        <Typography variant="body2" sx={{ color: '#2E7D32', fontWeight: 500 }}>
                          OTP sent to {formData.phoneNumber}
                        </Typography>
                      </Box>

                      <StyledTextField
                        fullWidth label="Enter 6-digit OTP" name="otp"
                        value={formData.otp} onChange={handleInputChange}
                        error={!!fieldErrors.otp} helperText={fieldErrors.otp}
                        inputProps={{ maxLength: 6 }}
                        placeholder="123456"
                        // ✅ Enter verifies OTP
                        onKeyDown={(e) => e.key === 'Enter' && handleOtpVerify()}
                        InputProps={{ startAdornment: <InputAdornment position="start"><Lock color="action" /></InputAdornment> }}
                        sx={{ mb: 2 }}
                      />
                      <Box sx={{ display: 'flex', gap: 2 }}>
                        <ActionButton fullWidth variant="outlined"
                          onClick={() => { setOtpSent(false); setFormData({ ...formData, otp: '' }); }}>
                          Resend OTP
                        </ActionButton>
                        <ActionButton fullWidth variant="contained" onClick={handleOtpVerify}
                          disabled={loading || !formData.otp} color="success" size="large">
                          {loading ? <CircularProgress size={24} color="inherit" /> : 'Verify & Login'}
                        </ActionButton>
                      </Box>
                    </Box>
                  </Fade>
                )}
              </Box>
            </Fade>
          )}

        </LoginPaper>
      </Slide>

      {/* ===== FORGOT PASSWORD DIALOG ===== */}
      <Dialog open={forgotOpen} onClose={() => setForgotOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>
          {forgotStep === 'email' ? 'Reset Password' : 'Enter New Password'}
        </DialogTitle>
        <DialogContent>
          {forgotError && (
            <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setForgotError('')}>
              {forgotError}
            </Alert>
          )}
          {forgotStep === 'email' ? (
            <StyledTextField
              fullWidth label="Registered Email" type="email"
              value={forgotEmail}
              onChange={(e) => { setForgotEmail(e.target.value); setForgotError(''); }}
              // ✅ Enter submits forgot password
              onKeyDown={(e) => e.key === 'Enter' && handleForgotRequest()}
              InputProps={{ startAdornment: <InputAdornment position="start"><Email color="action" /></InputAdornment> }}
              sx={{ mt: 1 }}
            />
          ) : (
            <Box>
              <StyledTextField
                fullWidth label="Reset Token (from email)" value={resetToken}
                onChange={(e) => { setResetToken(e.target.value); setForgotError(''); }}
                onKeyDown={(e) => e.key === 'Enter' && document.getElementById('new-password')?.focus()}
                sx={{ mb: 2, mt: 1 }}
              />
              <StyledTextField
                id="new-password"
                fullWidth label="New Password"
                type={showNewPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => { setNewPassword(e.target.value); setForgotError(''); }}
                helperText="At least 6 characters"
                inputProps={{ maxLength: 50 }}
                // ✅ Enter submits reset
                onKeyDown={(e) => e.key === 'Enter' && handleForgotReset()}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><Lock color="action" /></InputAdornment>,
                  endAdornment: <EyeToggle show={showNewPassword} onToggle={() => setShowNewPassword(p => !p)} />
                }}
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setForgotOpen(false)} sx={{ borderRadius: 2 }}>Cancel</Button>
          <ActionButton variant="contained"
            onClick={forgotStep === 'email' ? handleForgotRequest : handleForgotReset}
            disabled={forgotLoading}>
            {forgotLoading ? <CircularProgress size={22} color="inherit" /> :
              forgotStep === 'email' ? 'Send Reset Link' : 'Reset Password'}
          </ActionButton>
        </DialogActions>
      </Dialog>

      {/* ===== SNACKBAR ===== */}
      <Snackbar open={snackbar.open} autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity}
          sx={{ borderRadius: 2, boxShadow: '0 4px 20px rgba(0,0,0,0.15)', minWidth: 300 }}>
          {snackbar.message}
        </Alert>
      </Snackbar>

    </LoginContainer>
  );
};

export default LoginPage;