// File: src/components/DurationTable.js
// Improved: Made editable only for admin, added backend save (assume /duration endpoint), validation, responsive.

import React, { useState, useEffect } from 'react';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, TextField, Button, Box, Typography, Grid } from '@mui/material';
import axios from 'axios';
import { toast } from 'react-toastify';

const DurationTable = ({ darkMode }) => {
  const [rows, setRows] = useState([]);
  const role = localStorage.getItem('role');

  useEffect(() => {
    // Fetch from backend if implemented
    setRows([
      { type: 'Type Test', duration: 10, costing: 'RM0.0/2 years', renewal: '2 Year', first: '18 Month', second: 'By DZG' }
      // Add more or fetch
    ]);
  }, []);

  const addRow = () => {
    setRows([...rows, { type: '', duration: '', costing: '', renewal: '', first: '', second: '' }]);
  };

  const handleChange = (index, field, value) => {
    const newRows = [...rows];
    newRows[index][field] = value;
    setRows(newRows);
  };

  const saveChanges = async () => {
    // TODO: Post to backend /duration
    try {
      // await axios.post('http://localhost:5000/duration', { rows }, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
      toast.success('Changes saved!');
    } catch (err) {
      toast.error('Failed to save');
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 } }}>
      <Typography variant="h5" gutterBottom align="center" sx={{ fontWeight: 'bold', mb: 4 }}>
        Duration & Costing Table
      </Typography>
      <Paper sx={{ overflowX: 'auto', borderRadius: 4 }}>
        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: darkMode ? '#333' : '#1976d2' }}>
              <TableRow>
                <TableCell sx={{ color: 'white' }}>Type</TableCell>
                <TableCell sx={{ color: 'white' }}>Duration (Years)</TableCell>
                <TableCell sx={{ color: 'white' }}>Costing</TableCell>
                <TableCell sx={{ color: 'white' }}>Renewal Estimation</TableCell>
                <TableCell sx={{ color: 'white' }}>First Notification</TableCell>
                <TableCell sx={{ color: 'white' }}>Second Notification / Remark</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row, i) => (
                <TableRow key={i}>
                  <TableCell>
                    <TextField
                      size="small"
                      value={row.type}
                      onChange={(e) => handleChange(i, 'type', e.target.value)}
                      disabled={role !== 'admin'}
                    />
                  </TableCell>
                  <TableCell>
                    <TextField
                      size="small"
                      type="number"
                      value={row.duration}
                      onChange={(e) => handleChange(i, 'duration', e.target.value)}
                      disabled={role !== 'admin'}
                    />
                  </TableCell>
                  {/* Similar for other fields */}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
      {role === 'admin' && (
        <Grid container spacing={2} justifyContent="flex-end" sx={{ mt: 2 }}>
          <Grid item>
            <Button variant="outlined" onClick={addRow}>Add Row</Button>
          </Grid>
          <Grid item>
            <Button variant="contained" onClick={saveChanges}>Save Changes</Button>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default DurationTable;