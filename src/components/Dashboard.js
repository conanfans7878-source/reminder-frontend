// src/components/Dashboard.js
import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Tabs,
  Tab,
  Paper,
  Divider,
  useTheme,
} from '@mui/material';
import { Pie, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Container } from '@mui/material';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const Dashboard = ({ darkMode }) => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState(0); // 0 = Calibration, 1 = License
  const [data, setData] = useState({
    calibration: [],
    license: [],
  });

  useEffect(() => {
    fetchData('calibration');
    fetchData('license');
  }, []);

  const fetchData = async (type) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`http://localhost:5000/items?type=${type}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setData((prev) => ({ ...prev, [type]: res.data }));
    } catch (err) {
      console.error(`Failed to load ${type} data:`, err);
      toast.error(`Failed to load ${type} dashboard data`);
    } finally {
      setLoading(false);
    }
  };

  const currentType = tab === 0 ? 'calibration' : 'license';
  const currentItems = data[currentType] || [];

  // Pie Chart Data
  const pieData = useMemo(() => {
    const counts = { green: 0, yellow: 0, red: 0 };
    currentItems.forEach((item) => {
      const status = item.status || 'green';
      counts[status] = (counts[status] || 0) + 1;
    });

    const total = currentItems.length || 1;
    return {
      labels: ['Green (Safe)', 'Yellow (Warning)', 'Red (Urgent)'],
      datasets: [
        {
          data: [counts.green, counts.yellow, counts.red],
          backgroundColor: ['#4caf50', '#ff9800', '#f44336'],
          borderWidth: 1,
          hoverOffset: 20,
        },
      ],
    };
  }, [currentItems]);

  // Bar Chart Data – Monthly due counts
  const barData = useMemo(() => {
    const monthly = Array(12).fill(0);
    const currentYear = new Date().getFullYear();

    currentItems.forEach((item) => {
      const due = new Date(item.next_due_date);
      if (due.getFullYear() === currentYear) {
        monthly[due.getMonth()] += 1;
      }
    });

    return {
      labels: [
        'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
      ],
      datasets: [
        {
          label: 'Items Due',
          data: monthly,
          backgroundColor: '#1976d2',
          borderColor: '#1565c0',
          borderWidth: 1,
          borderRadius: 6,
        },
      ],
    };
  }, [currentItems]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: darkMode ? '#e0e0e0' : '#333',
          font: { size: 13 },
          padding: 20,
        },
      },
      tooltip: {
        backgroundColor: darkMode ? '#333' : '#fff',
        titleColor: darkMode ? '#fff' : '#333',
        bodyColor: darkMode ? '#ddd' : '#555',
        borderColor: darkMode ? '#555' : '#ddd',
        borderWidth: 1,
      },
    },
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '70vh' }}>
        <CircularProgress size={60} thickness={4} />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 2, md: 4 } }}>
      <Typography
        variant="h4"
        component="h1"
        fontWeight="bold"
        align="center"
        gutterBottom
        sx={{ mb: 4, color: darkMode ? '#fff' : '#1976d2' }}
      >
        Dashboard Overview
      </Typography>

      {/* <Paper elevation={3} sx={{ borderRadius: 3, overflow: 'hidden', mb: 4 }}>
        <Tabs
          value={tab}
          onChange={(_, newValue) => setTab(newValue)}
          variant="fullWidth"
          indicatorColor="primary"
          textColor="primary"
        >
          <Tab label="Calibration Reminders" />
          <Tab label="License Reminders" />
        </Tabs>
        <Divider />
      </Paper> */}

      <Grid container spacing={4}>
        {/* Pie Chart - Status Distribution */}
        <Grid item xs={12} lg={6}>
          <Card sx={{ height: '100%', borderRadius: 3, boxShadow: 4 }}>
            <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <Typography variant="h6" align="center" gutterBottom sx={{ fontWeight: 600 }}>
                Status Distribution
              </Typography>
              <Box sx={{ flexGrow: 1, position: 'relative' }}>
                {currentItems.length === 0 ? (
                  <Box
                    sx={{
                      height: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'text.secondary',
                    }}
                  >
                    <Typography>No data available</Typography>
                  </Box>
                ) : (
                  <Pie
                    data={pieData}
                    options={{
                      ...chartOptions,
                      plugins: {
                        ...chartOptions.plugins,
                        tooltip: {
                          ...chartOptions.plugins.tooltip,
                          callbacks: {
                            label: (context) => {
                              const value = context.raw;
                              const total = context.dataset.data.reduce((a, b) => a + b, 0);
                              const percent = ((value / total) * 100).toFixed(1);
                              return `${context.label}: ${value} (${percent}%)`;
                            },
                          },
                        },
                      },
                    }}
                  />
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Bar Chart - Monthly Due */}
        <Grid item xs={12} lg={6}>
          <Card sx={{ height: '100%', borderRadius: 3, boxShadow: 4 }}>
            <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <Typography variant="h6" align="center" gutterBottom sx={{ fontWeight: 600 }}>
                Items Due in {new Date().getFullYear()}
              </Typography>
              <Box sx={{ flexGrow: 1, position: 'relative' }}>
                {currentItems.length === 0 ? (
                  <Box
                    sx={{
                      height: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'text.secondary',
                    }}
                  >
                    <Typography>No upcoming due dates</Typography>
                  </Box>
                ) : (
                  <Bar
                    data={barData}
                    options={{
                      ...chartOptions,
                      scales: {
                        y: {
                          beginAtZero: true,
                          title: {
                            display: true,
                            text: 'Number of Items',
                            color: darkMode ? '#ddd' : '#333',
                          },
                          ticks: { color: darkMode ? '#ccc' : '#555' },
                        },
                        x: {
                          ticks: { color: darkMode ? '#ccc' : '#555' },
                        },
                      },
                      plugins: {
                        ...chartOptions.plugins,
                        tooltip: {
                          ...chartOptions.plugins.tooltip,
                          callbacks: {
                            label: (context) => `${context.dataset.label}: ${context.raw} items`,
                          },
                        },
                      },
                    }}
                  />
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Summary stats */}
      <Box sx={{ mt: 6, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          Total {currentType} items: <strong>{currentItems.length}</strong>
          {' • '}
          Urgent (Red): <strong>{pieData.datasets[0].data[2]}</strong>
        </Typography>
      </Box>
    </Container>
  );
};

export default Dashboard;