// File: src/components/UserProfile.js
// Improved: Connected to backend for change password, added more profile info, better UI, validation.

import React, { useState } from 'react';
import {
  Box, Paper, Typography, Avatar, Button, TextField, Divider,
  List, ListItem, ListItemIcon, ListItemText, Alert
} from '@mui/material';
import { AccountCircle, Email, AdminPanelSettings, Lock } from '@mui/icons-material';
import { toast } from 'react-toastify';
import axios from 'axios';

const UserProfile = ({ darkMode }) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const userRole = localStorage.getItem('role') || 'User';
  const username = 'Aziman'; // Fetch from token or backend
  const email = 'aziman615@gmail.com.my';

  const handleChangePassword = async () => {
    setError('');
    setSuccess('');
    if (newPassword !== confirmPassword) return setError('New passwords do not match!');
    if (newPassword.length < 4) return setError('Password must be at least 4 characters');

    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/change-password', { currentPassword, newPassword }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSuccess('Your password has been updated.');
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to change password');
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 800, mx: 'auto' }}>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>
        User Profile
      </Typography>

      <Paper elevation={6} sx={{ p: 4, borderRadius: 3, bgcolor: darkMode ? '#1e1e1e' : '#fff' }}>
        <Box display="flex" alignItems="center" gap={3} mb={4}>
          <Avatar 
            sx={{ 
              width: { xs: 80, md: 100 }, 
              height: { xs: 80, md: 100 }, 
              bgcolor: '#1976d2', 
              fontSize: '3rem' 
            }}
          >
            {username.charAt(0).toUpperCase()}
          </Avatar>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
              {username}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              <AdminPanelSettings sx={{ verticalAlign: 'middle', mr: 1 }} />
              {userRole.charAt(0).toUpperCase() + userRole.slice(1)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              <Email sx={{ verticalAlign: 'middle', mr: 1 }} />
              {email}
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ my: 4 }} />

        <Typography variant="h6" gutterBottom>
          Change Password
        </Typography>

        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <List>
          <ListItem>
            <ListItemIcon><Lock /></ListItemIcon>
            <TextField
              label="Current Password"
              type="password"
              fullWidth
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </ListItem>
          <ListItem>
            <ListItemIcon><Lock /></ListItemIcon>
            <TextField
              label="New Password"
              type="password"
              fullWidth
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </ListItem>
          <ListItem>
            <ListItemIcon><Lock /></ListItemIcon>
            <TextField
              label="Confirm New Password"
              type="password"
              fullWidth
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </ListItem>
        </List>

        <Box textAlign="right" mt={3}>
          <Button 
            variant="contained" 
            size="large"
            onClick={handleChangePassword}
            sx={{ px: 4 }}
          >
            Update Password
          </Button>
        </Box>

        <Box mt={5} textAlign="center" color="text.secondary">
          <Typography variant="body2">
            Reminder System v2.0 • Built with React + Node.js
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
};

export default UserProfile;