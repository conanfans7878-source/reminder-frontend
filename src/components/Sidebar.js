// src/components/Sidebar.js
import React from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Box,
  Typography,
  Divider,
  useMediaQuery,
  IconButton,
  alpha,
} from '@mui/material';
import {
  Dashboard,
  ListAlt,
  AccessTime,
  People,
  Logout,
  AccountCircle,
  Close as CloseIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useTheme } from '@mui/material/styles';

const Sidebar = ({ open, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    toast.success('Logged out successfully! Goodbye');
    navigate('/');
  };

  const menu = [
    { text: 'Dashboard', icon: <Dashboard />, path: '/dashboard' },
    { text: 'Reminders', icon: <ListAlt />, path: '/calibration' },
    // { text: 'License Reminders', icon: <ListAlt />, path: '/licenses' },
    // { text: 'Duration & Costing', icon: <AccessTime />, path: '/duration' },
    // { text: 'PIC List', icon: <People />, path: '/pic' },
    { text: 'Profile', icon: <AccountCircle />, path: '/profile' },
  ];

  const drawerProps = isMobile
    ? {
        variant: 'temporary',
        open,
        onClose,
        ModalProps: { keepMounted: true },
      }
    : { variant: 'permanent', open: true };

  return (
    <Drawer
      {...drawerProps}
      sx={{
        width: 280,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: 280,
          boxSizing: 'border-box',
          // Creative gradient background
          background: 'linear-gradient(135deg, #1a1a1a 0%, #0f0f0f 50%, #1a0000 100%)',
          color: '#ffffff',
          borderRight: 'none',
          boxShadow: '4px 0 25px rgba(0,0,0,0.6)',
        },
      }}
    >
      {/* Header with gradient accent */}
      <Box
        sx={{
          p: 3,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'linear-gradient(to right, #c62828, #b71c1c)',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <Typography
          variant="h5"
          sx={{
            fontWeight: 'bold',
            letterSpacing: '0.5px',
            background: 'linear-gradient(90deg, #ffffff, #ffcccc)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Reminder System
        </Typography>

        {isMobile && (
          <IconButton onClick={onClose} sx={{ color: '#ffffff' }}>
            <CloseIcon />
          </IconButton>
        )}
      </Box>

      <Divider sx={{ bgcolor: 'rgba(255,255,255,0.08)' }} />

      <List sx={{ px: 1 }}>
        {menu.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <ListItem
              button
              key={item.text}
              onClick={() => {
                navigate(item.path);
                if (isMobile) onClose();
              }}
              sx={{
                my: 0.5,
                borderRadius: 2,
                background: isActive
                  ? 'linear-gradient(90deg, #c62828, #b71c1c)'
                  : 'transparent',
                color: isActive ? '#ffffff' : 'rgba(255,255,255,0.85)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: isActive
                    ? 'linear-gradient(90deg, #d32f2f, #c62828)'
                    : 'rgba(198,40,40,0.15)',
                  transform: 'translateX(8px)',
                  boxShadow: isActive ? '0 4px 15px rgba(198,40,40,0.4)' : 'none',
                },
              }}
            >
              <ListItemIcon
                sx={{
                  color: isActive ? '#ffffff' : 'rgba(255,255,255,0.7)',
                  minWidth: 48,
                  transition: 'transform 0.3s ease',
                  '&:hover': { transform: 'scale(1.2)' },
                }}
              >
                {React.cloneElement(item.icon, {
                  sx: { fontSize: 26 },
                })}
              </ListItemIcon>

              <ListItemText
                primary={item.text}
                primaryTypographyProps={{
                  fontWeight: isActive ? 600 : 500,
                  fontSize: '0.95rem',
                }}
              />
            </ListItem>
          );
        })}
      </List>

      <Box sx={{ flexGrow: 1 }} />

      <Divider sx={{ bgcolor: 'rgba(255,255,255,0.08)', my: 1 }} />

      {/* Logout button with red accent */}
      <ListItem
        button
        onClick={handleLogout}
        sx={{
          mx: 1,
          mb: 2,
          borderRadius: 2,
          color: '#ff6b6b',
          background: 'rgba(198,40,40,0.08)',
          '&:hover': {
            background: 'rgba(198,40,40,0.18)',
            transform: 'translateX(4px)',
          },
        }}
      >
        <ListItemIcon sx={{ color: '#ff6b6b' }}>
          <Logout />
        </ListItemIcon>
        <ListItemText primary="Logout" />
      </ListItem>
    </Drawer>
  );
};

export default Sidebar;