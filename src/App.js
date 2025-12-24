// src/App.js
import React, { useState, useMemo, useEffect } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline, useMediaQuery } from '@mui/material';
import { Box, IconButton } from '@mui/material';
import { Menu as MenuIcon } from '@mui/icons-material';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Login from './components/Login';
import Dashboard from './components/Dashboard';
import ReminderList from './components/ReminderList'; // will receive reminderType prop
import DurationTable from './components/DurationTable';
import PICList from './components/PICList';
import Sidebar from './components/Sidebar';
import UserProfile from './components/UserProfile';

// Simple auth guard component
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/" replace />;
};

// Main layout with sidebar + mobile toggle
const AppLayout = ({ children, darkMode, toggleDarkMode }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const isMobile = useMediaQuery('(max-width:900px)');
  const location = useLocation();

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  // Auto-close mobile drawer on route change
  useEffect(() => {
    if (isMobile) setMobileOpen(false);
  }, [location.pathname, isMobile]);

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <CssBaseline />

      {/* Sidebar – permanent on desktop, temporary on mobile */}
      <Sidebar
        darkMode={darkMode}
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      {/* Main content */}
      <Box component="main" sx={{ flexGrow: 1, bgcolor: 'background.default' }}>
        {/* Mobile menu button */}
        {isMobile && (
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ ml: 2, mt: 2, display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
        )}

        <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
          {children}
        </Box>
      </Box>

      <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme={darkMode ? 'dark' : 'light'}
        limit={4}
      />
    </Box>
  );
};

function App() {
  // Dark mode state – persist in localStorage
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : false;
  });

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem('darkMode', JSON.stringify(next));
      return next;
    });
  };

  // Memoized theme – updates when darkMode changes
  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: darkMode ? 'dark' : 'light',
          primary: {
            main: darkMode ? '#90caf9' : '#1976d2',
          },
          secondary: {
            main: '#f48fb1',
          },
          background: {
            default: darkMode ? '#121212' : '#f8fbff',
            paper: darkMode ? '#1e1e1e' : '#ffffff',
          },
          success: { main: '#4caf50' },
          warning: { main: '#ff9800' },
          error: { main: '#f44336' },
        },
        typography: {
          fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
          h4: { fontWeight: 700 },
          h5: { fontWeight: 600 },
          h6: { fontWeight: 600 },
        },
        components: {
          MuiButton: {
            styleOverrides: {
              root: {
                borderRadius: 10,
                textTransform: 'none',
                fontWeight: 600,
                padding: '10px 20px',
              },
            },
          },
          MuiCard: {
            styleOverrides: {
              root: {
                borderRadius: 16,
                boxShadow: darkMode
                  ? '0 8px 32px rgba(0,0,0,0.4)'
                  : '0 8px 32px rgba(0,0,0,0.08)',
                transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                '&:hover': {
                  transform: 'translateY(-6px)',
                  boxShadow: darkMode
                    ? '0 16px 48px rgba(0,0,0,0.5)'
                    : '0 16px 48px rgba(0,0,0,0.12)',
                },
              },
            },
          },
          MuiPaper: {
            styleOverrides: {
              root: {
                borderRadius: 12,
              },
            },
          },
          MuiTableContainer: {
            styleOverrides: {
              root: {
                borderRadius: 12,
                overflow: 'hidden',
                boxShadow: darkMode
                  ? '0 4px 20px rgba(0,0,0,0.3)'
                  : '0 4px 20px rgba(0,0,0,0.05)',
              },
            },
          },
        },
      }),
    [darkMode]
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Login />} />

          {/* Protected – wrapped in layout */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <AppLayout darkMode={darkMode} toggleDarkMode={toggleDarkMode}>
                  <Dashboard darkMode={darkMode} />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/calibration"
            element={
              <ProtectedRoute>
                <AppLayout darkMode={darkMode} toggleDarkMode={toggleDarkMode}>
                  <ReminderList darkMode={darkMode} reminderType="calibration" />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/licenses"
            element={
              <ProtectedRoute>
                <AppLayout darkMode={darkMode} toggleDarkMode={toggleDarkMode}>
                  <ReminderList darkMode={darkMode} reminderType="license" />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/duration"
            element={
              <ProtectedRoute>
                <AppLayout darkMode={darkMode} toggleDarkMode={toggleDarkMode}>
                  <DurationTable darkMode={darkMode} />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/pic"
            element={
              <ProtectedRoute>
                <AppLayout darkMode={darkMode} toggleDarkMode={toggleDarkMode}>
                  <PICList darkMode={darkMode} />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <AppLayout darkMode={darkMode} toggleDarkMode={toggleDarkMode}>
                  <UserProfile darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          {/* Catch-all → redirect to dashboard or login */}
          <Route path="*" element={<Navigate to={localStorage.getItem('token') ? "/dashboard" : "/"} replace />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;