// File: src/components/PICList.js
// Improved: Made table responsive, added search filter, sortable columns, nicer styling.

import React, { useState } from 'react';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Typography, Box, TextField, InputAdornment } from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';
import { TableSortLabel } from '@mui/material';

const PICList = ({ darkMode }) => {
  const [search, setSearch] = useState('');
  const [orderBy, setOrderBy] = useState('name');
  const [order, setOrder] = useState('asc');

  const pics = [ 
    // ... (same data)
  ]; // Assuming same data, but can fetch from backend if needed

  const filteredPics = pics.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.contact.includes(search) || 
    p.email.toLowerCase().includes(search.toLowerCase())
  ).sort((a, b) => {
    if (orderBy === 'name') {
      return order === 'asc' ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name);
    }
    // Add more sorting fields if needed
    return 0;
  });

  const handleSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 } }}>
      <Typography variant="h4" gutterBottom>PIC Contact List</Typography>
      <TextField
        fullWidth
        label="Search PIC"
        variant="outlined"
        value={search}
        onChange={e => setSearch(e.target.value)}
        InputProps={{
          startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment>,
        }}
        sx={{ mb: 3 }}
      />
      <TableContainer component={Paper} sx={{ overflowX: 'auto' }}>
        <Table>
          <TableHead sx={{ bgcolor: darkMode ? '#333' : '#1976d2' }}>
            <TableRow>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>
                <TableSortLabel
                  active={orderBy === 'name'}
                  direction={orderBy === 'name' ? order : 'asc'}
                  onClick={() => handleSort('name')}
                  sx={{ color: 'white !important' }}
                >
                  Name
                </TableSortLabel>
              </TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Contact</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Email</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredPics.map((p, i) => (
              <TableRow key={i} hover>
                <TableCell>{p.name}</TableCell>
                <TableCell>{p.contact}</TableCell>
                <TableCell><a href={`mailto:${p.email}`} style={{ color: '#1976d2' }}>{p.email}</a></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default PICList;