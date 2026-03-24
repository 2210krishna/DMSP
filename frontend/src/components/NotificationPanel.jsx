import React, { useState, useEffect } from 'react';
import {
  IconButton, Badge, Box, Typography, Paper,
  List, ListItem, ListItemText, Divider, Button,
  CircularProgress, ClickAwayListener
} from '@mui/material';
import { NotificationsOutlined, DoneAll } from '@mui/icons-material';
import api from '../api/api';

const NotificationPanel = () => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchUnreadCount = async () => {
    try {
      const res = await api.get('/api/notifications/unread-count');
      setUnreadCount(res.data.count || 0);
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/notifications');
      setNotifications(res.data || []);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAllRead = async () => {
    try {
      await api.put('/api/notifications/mark-read');
      setUnreadCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (open) fetchNotifications();
  }, [open]);

  return (
    <ClickAwayListener onClickAway={() => setOpen(false)}>
      <Box sx={{ position: 'relative' }}>
        <IconButton
          color="inherit"
          onClick={() => setOpen(prev => !prev)}
          sx={{ '&:hover': { backgroundColor: 'rgba(255,255,255,0.2)' } }}
        >
          <Badge badgeContent={unreadCount > 0 ? unreadCount : null} color="error">
            <NotificationsOutlined />
          </Badge>
        </IconButton>

        {open && (
          <Paper elevation={8} sx={{
            position: 'absolute', right: 0, top: '48px',
            width: 360, maxHeight: 480, overflow: 'hidden',
            display: 'flex', flexDirection: 'column',
            borderRadius: 2, zIndex: 1300,
            boxShadow: '0 12px 40px rgba(0,0,0,0.15)',
          }}>
            {/* Header */}
            <Box sx={{
              px: 2, py: 1.5, display: 'flex',
              justifyContent: 'space-between', alignItems: 'center',
              borderBottom: '1px solid #E0E0E0', background: '#FAFAFA'
            }}>
              <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1rem' }}>
                Notifications
                {unreadCount > 0 && (
                  <Typography component="span" sx={{ ml: 1, fontSize: '0.75rem', color: '#E74C3C', fontWeight: 700 }}>
                    {unreadCount} new
                  </Typography>
                )}
              </Typography>
              {unreadCount > 0 && (
                <Button size="small" startIcon={<DoneAll fontSize="small" />}
                  onClick={markAllRead} sx={{ textTransform: 'none', fontSize: '0.75rem' }}>
                  Mark all read
                </Button>
              )}
            </Box>

            {/* List */}
            <Box sx={{ overflowY: 'auto', flex: 1 }}>
              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                  <CircularProgress size={28} />
                </Box>
              ) : notifications.length === 0 ? (
                <Box sx={{ py: 5, textAlign: 'center' }}>
                  <NotificationsOutlined sx={{ fontSize: 40, color: '#CBD5E0', mb: 1 }} />
                  <Typography variant="body2" color="text.secondary">No notifications yet</Typography>
                </Box>
              ) : (
                <List disablePadding>
                  {notifications.map((notif, index) => (
                    <React.Fragment key={notif.id}>
                      <ListItem alignItems="flex-start" sx={{
                        backgroundColor: notif.read ? 'transparent' : 'rgba(39,174,96,0.06)',
                        px: 2, py: 1.5,
                        '&:hover': { backgroundColor: '#F5F7FA' }
                      }}>
                        <Box sx={{ mt: 0.8, mr: 1.5 }}>
                          <Box sx={{
                            width: 8, height: 8, borderRadius: '50%',
                            backgroundColor: notif.read ? 'transparent' : '#27AE60'
                          }} />
                        </Box>
                        <ListItemText
                          primary={
                            <Typography variant="body2" sx={{ fontWeight: notif.read ? 400 : 600, color: '#2C3E50' }}>
                              {notif.message}
                            </Typography>
                          }
                          secondary={
                            <Typography variant="caption" color="text.secondary">
                              {new Date(notif.createdAt).toLocaleString()}
                            </Typography>
                          }
                        />
                      </ListItem>
                      {index < notifications.length - 1 && <Divider component="li" />}
                    </React.Fragment>
                  ))}
                </List>
              )}
            </Box>
          </Paper>
        )}
      </Box>
    </ClickAwayListener>
  );
};

export default NotificationPanel;