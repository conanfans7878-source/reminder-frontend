// src/components/ReminderList.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  TextField,
  Container,
  Typography,
  Box,
  IconButton,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Chip,
  Fab,
  Tooltip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TablePagination,
  TableSortLabel,
  Alert,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Upload as UploadIcon,
  Search as SearchIcon,
  Download as DownloadIcon,
  Send as SendIcon,
  DeleteOutline,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const ReminderList = ({ reminderType }) => {
  const [items, setItems] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [formData, setFormData] = useState({
    item_name: '',
    type: '',
    category: '',
    serial: '',
    pic_email: '',
    next_due_date: '',
    reminder_type: reminderType,
    reminders: [{ date: '', time: '08:00' }],
  });
  const [editId, setEditId] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [orderBy, setOrderBy] = useState('next_due_date');
  const [order, setOrder] = useState('asc');
  const [formError, setFormError] = useState('');
  const [loadedReminders, setLoadedReminders] = useState([]); // New: store reminders separately for edit view

  const role = localStorage.getItem('role');
  const navigate = useNavigate();

  // Calculate days left + status
  const calculateDaysLeftAndStatus = (dueDate) => {
    if (!dueDate) return { daysLeft: null, daysText: '-', status: 'unknown' };

    const now = new Date();
    const due = new Date(dueDate);
    const diffTime = due - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    let status = 'green';
    if (diffDays <= 0) status = 'red';
    else if (diffDays <= 30) status = 'yellow';

    return {
      daysLeft: diffDays,
      daysText: diffDays > 0 ? `${diffDays} days left` : `${Math.abs(diffDays)} days overdue`,
      status,
    };
  };

  useEffect(() => {
    fetchItems();
  }, [reminderType, refreshKey]);

  useEffect(() => {
    let result = items.map((item) => {
      const { daysLeft, daysText, status } = calculateDaysLeftAndStatus(item.next_due_date);
      return {
        ...item,
        daysLeft,
        daysText,
        status,
      };
    });

    if (search.trim()) {
      const lowerSearch = search.toLowerCase();
      result = result.filter(
        (i) =>
          (i.item_name || '').toLowerCase().includes(lowerSearch) ||
          (i.pic_email || '').toLowerCase().includes(lowerSearch) ||
          (i.serial || '').toLowerCase().includes(lowerSearch)
      );
    }

    if (statusFilter !== 'all') {
      result = result.filter((i) => i.status === statusFilter);
    }

    result.sort((a, b) => {
      if (orderBy === 'next_due_date') {
        const dateA = new Date(a.next_due_date || '1970-01-01');
        const dateB = new Date(b.next_due_date || '1970-01-01');
        return order === 'asc' ? dateA - dateB : dateB - dateA;
      }
      if (orderBy === 'daysLeft') {
        const aDays = a.daysLeft ?? 9999;
        const bDays = b.daysLeft ?? 9999;
        return order === 'asc' ? aDays - bDays : bDays - aDays;
      }
      return 0;
    });

    setFiltered(result);
  }, [items, search, statusFilter, order, orderBy]);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No token');

      const res = await axios.get(`http://localhost:5000/items?type=${reminderType}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log(`Fetched ${res.data.length} items for ${reminderType}:`, res.data);
      setItems(res.data);
    } catch (err) {
      console.error('Fetch items failed:', err);
      toast.error('Failed to load data. Please login again.');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => setFile(e.target.files[0]);

  const handleSubmit = async () => {
    setFormError('');

    if (!formData.item_name?.trim()) return setFormError('Item name is required');
    if (!formData.pic_email?.includes('@')) return setFormError('At least one valid email is required');
    if (!formData.next_due_date) return setFormError('Next due date is required');

    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Authentication token missing');
      return;
    }

    try {
      const { reminders, ...cleanItemData } = formData;
      cleanItemData.reminder_type = reminderType;

      let itemId = editId;

      if (editId) {
        await axios.put(`http://localhost:5000/items/${editId}`, cleanItemData, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.info('Item updated');
      } else {
        const res = await axios.post('http://localhost:5000/items', cleanItemData, {
          headers: { Authorization: `Bearer ${token}` },
        });
        itemId = res.data.id;
        toast.info('Item created');
      }

      if (reminders?.length > 0) {
        await axios.post(
          `http://localhost:5000/save-reminders/${itemId}`,
          { reminders },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.info('Reminders saved');
      }

      toast.success(editId ? 'Item & reminders updated!' : 'Item added successfully!');

      setOpenModal(false);
      resetForm();

      setRefreshKey((prev) => prev + 1);
      await fetchItems();

      setTimeout(() => {
        setItems((prev) => [...prev]);
      }, 300);
    } catch (err) {
      console.error('Submit failed:', err.response?.data || err);
      const errorMsg = err.response?.data?.error || err.message || 'Unknown error';
      toast.error(`Operation failed: ${errorMsg}`);
    }
  };

  const resetForm = () => {
    setFormData({
      item_name: '',
      type: '',
      category: '',
      serial: '',
      pic_email: '',
      next_due_date: '',
      reminder_type: reminderType,
      reminders: [{ date: '', time: '08:00' }],
    });
    setEditId(null);
    setFormError('');
    setLoadedReminders([]); // Reset loaded reminders
  };

  const handleEdit = async (item) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`http://localhost:5000/item-reminders/${item.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const loaded = res.data.length > 0
        ? res.data.map((r) => ({ date: r.remind_date, time: r.remind_time }))
        : [{ date: '', time: '08:00' }];

      setLoadedReminders(loaded); // Store separately for display

      const cleanItem = { ...item };
      delete cleanItem.daysLeft;
      delete cleanItem.daysText;
      delete cleanItem.status;

      setFormData({ ...cleanItem, reminders: loaded });
      setEditId(item.id);
      setOpenModal(true);
    } catch (err) {
      console.error('Load edit data failed:', err);
      toast.error('Failed to load item details');
    }
  };

  // Find latest upcoming reminder
  const getLatestReminderText = () => {
    if (!editId || loadedReminders.length === 0) return 'No reminders set';

    const upcoming = loadedReminders
      .filter(r => r.date && new Date(r.date) >= new Date())
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    if (upcoming.length === 0) return 'No upcoming reminders';

    const latest = upcoming[0];
    return `${latest.date} at ${latest.time}`;
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this item and all its reminders?')) return;

    const token = localStorage.getItem('token');
    try {
      await axios.delete(`http://localhost:5000/items/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Item deleted successfully');
      setRefreshKey((prev) => prev + 1);
      await fetchItems();
    } catch (err) {
      toast.error('Failed to delete item');
    }
  };

  const handleSendNow = async (id) => {
    if (!window.confirm('Send reminder email NOW?')) return;

    const token = localStorage.getItem('token');
    try {
      const res = await axios.post(`http://localhost:5000/send-now/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success(res.data.msg || 'Reminder email sent successfully!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to send reminder');
    }
  };

  const handleUpload = async () => {
    if (!file) return toast.error('Please select a file first');

    const formDataUpload = new FormData();
    formDataUpload.append('file', file);

    const token = localStorage.getItem('token');
    try {
      await axios.post('http://localhost:5000/upload-excel', formDataUpload, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`,
        },
      });
      toast.success('Excel file uploaded successfully!');
      setRefreshKey((prev) => prev + 1);
      await fetchItems();
      setFile(null);
    } catch (err) {
      toast.error('Excel upload failed');
    }
  };

  const handleExport = () => {
    try {
      const ws = XLSX.utils.json_to_sheet(filtered);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Reminders');
      XLSX.writeFile(wb, `${reminderType}-reminders-${new Date().toISOString().slice(0,10)}.xlsx`);
      toast.success('Export completed');
    } catch (err) {
      toast.error('Failed to export data');
    }
  };

  const handleSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '70vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ p: { xs: 2, md: 4 } }}>
      <Typography variant="h4" gutterBottom align="center" sx={{ fontWeight: 'bold', mb: 4 }}>
        {reminderType.charAt(0).toUpperCase() + reminderType.slice(1)} Reminder List
      </Typography>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Search items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
        </Grid>

        <Grid item xs={12} md={3}>
          <FormControl fullWidth>
            <InputLabel>Status Filter</InputLabel>
            <Select
              value={statusFilter}
              label="Status Filter"
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <MenuItem value="all">All</MenuItem>
              <MenuItem value="green">Green</MenuItem>
              <MenuItem value="yellow">Yellow</MenuItem>
              <MenuItem value="red">Red</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} md={3}>
          <Box display="flex" gap={2} flexWrap="wrap" justifyContent={{ xs: 'flex-start', md: 'flex-end' }}>
            {role === 'admin' && (
              <>
                <Button variant="outlined" component="label" startIcon={<UploadIcon />}>
                  Upload Excel
                  <input type="file" hidden onChange={handleFileChange} accept=".xlsx,.xls" />
                </Button>
                {file && (
                  <Button variant="contained" color="primary" onClick={handleUpload}>
                    Submit Upload
                  </Button>
                )}
              </>
            )}
            <Button variant="outlined" startIcon={<DownloadIcon />} onClick={handleExport}>
              Export
            </Button>
          </Box>
        </Grid>
      </Grid>

      <Paper sx={{ overflowX: 'auto', borderRadius: 4, boxShadow: 3 }}>
        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: '#1976d2' }}>
              <TableRow>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Item Name</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Type</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Serial</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>PIC Email</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>
                  <TableSortLabel
                    active={orderBy === 'next_due_date'}
                    direction={orderBy === 'next_due_date' ? order : 'asc'}
                    onClick={() => handleSort('next_due_date')}
                    sx={{ color: 'white !important' }}
                  >
                    Due Date
                  </TableSortLabel>
                </TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>
                  <TableSortLabel
                    active={orderBy === 'daysLeft'}
                    direction={orderBy === 'daysLeft' ? order : 'asc'}
                    onClick={() => handleSort('daysLeft')}
                    sx={{ color: 'white !important' }}
                  >
                    Days Left
                  </TableSortLabel>
                </TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Status</TableCell>
                {role === 'admin' && (
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }} align="center">
                    Actions
                  </TableCell>
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((item) => (
                <TableRow key={item.id} hover>
                  <TableCell>{item.item_name || '-'}</TableCell>
                  <TableCell>{item.type || '-'}</TableCell>
                  <TableCell>{item.serial || '-'}</TableCell>
                  <TableCell>{item.pic_email || '-'}</TableCell>
                  <TableCell>{item.next_due_date || '-'}</TableCell>
                  <TableCell>
                    <Chip
                      label={item.daysText || '-'}
                      color={
                        item.daysLeft <= 0
                          ? 'error'
                          : item.daysLeft <= 30
                          ? 'warning'
                          : 'success'
                      }
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={item.status?.toUpperCase() || 'UNKNOWN'}
                      color={
                        item.status === 'green'
                          ? 'success'
                          : item.status === 'yellow'
                          ? 'warning'
                          : 'error'
                      }
                      size="small"
                    />
                  </TableCell>
                  {role === 'admin' && (
                    <TableCell align="center">
                      <Box display="flex" gap={1} justifyContent="center">
                        <Tooltip title="Send Reminder Now">
                          <IconButton color="secondary" size="small" onClick={() => handleSendNow(item.id)}>
                            <SendIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit">
                          <IconButton color="primary" size="small" onClick={() => handleEdit(item)}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete">
                          <IconButton color="error" size="small" onClick={() => handleDelete(item.id)}>
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          rowsPerPageOptions={[10, 25, 50]}
          component="div"
          count={filtered.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
        />
      </Paper>

      {/* Add/Edit Dialog */}
      <Dialog
        open={openModal}
        onClose={() => setOpenModal(false)}
        maxWidth="md"
        fullWidth
        fullScreen={{ xs: true, sm: false }}
      >
        <DialogTitle sx={{ textAlign: 'center', fontWeight: 'bold' }}>
          {editId ? 'Edit Item' : 'Add New Item'}
        </DialogTitle>

        <DialogContent dividers>
          {formError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {formError}
            </Alert>
          )}

          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                label="Item Name"
                value={formData.item_name || ''}
                onChange={(e) => setFormData({ ...formData, item_name: e.target.value })}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Type"
                value={formData.type || ''}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Category"
                value={formData.category || ''}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Serial Number"
                value={formData.serial || ''}
                onChange={(e) => setFormData({ ...formData, serial: e.target.value })}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                required
                label="PIC Email(s) - comma separated"
                value={formData.pic_email || ''}
                onChange={(e) => setFormData({ ...formData, pic_email: e.target.value })}
                helperText="Example: user1@company.com, user2@gmail.com"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                required
                label="Next Due Date"
                type="date"
                InputLabelProps={{ shrink: true }}
                value={formData.next_due_date || ''}
                onChange={(e) => setFormData({ ...formData, next_due_date: e.target.value })}
                inputProps={{
                  min: new Date().toISOString().split('T')[0],
                }}
              />
            </Grid>
          </Grid>

          {/* Latest Due Date & Reminder Info (read-only) */}
          {editId && (
            <Box sx={{ mt: 4, p: 3, bgcolor: 'grey.100', borderRadius: 2, border: '1px solid #ddd' }}>
              <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                Current Record Info
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Latest Due Date"
                    value={items.find(i => i.id === editId)?.next_due_date || 'Not set'}
                    InputProps={{ readOnly: true }}
                    variant="outlined"
                    size="small"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Latest Reminder"
                    value={getLatestReminderText()}
                    InputProps={{ readOnly: true }}
                    variant="outlined"
                    size="small"
                  />
                </Grid>
              </Grid>
            </Box>
          )}

          <Typography variant="h6" sx={{ mt: 4, mb: 2 }}>
            Reminder Schedule
          </Typography>

          {formData.reminders?.map((rem, index) => (
            <Grid container spacing={2} key={index} sx={{ mb: 2, alignItems: 'center' }}>
              <Grid item xs={5}>
                <TextField
                  fullWidth
                  type="date"
                  label="Reminder Date"
                  InputLabelProps={{ shrink: true }}
                  value={rem.date || ''}
                  onChange={(e) => {
                    const newRem = [...formData.reminders];
                    newRem[index] = { ...newRem[index], date: e.target.value };
                    setFormData({ ...formData, reminders: newRem });
                  }}
                />
              </Grid>

              <Grid item xs={5}>
                <TextField
                  fullWidth
                  type="time"
                  label="Reminder Time"
                  InputLabelProps={{ shrink: true }}
                  value={rem.time || ''}
                  onChange={(e) => {
                    const newRem = [...formData.reminders];
                    newRem[index] = { ...newRem[index], time: e.target.value };
                    setFormData({ ...formData, reminders: newRem });
                  }}
                />
              </Grid>

              <Grid item xs={2}>
                <IconButton
                  color="error"
                  onClick={() => {
                    const newRem = formData.reminders.filter((_, i) => i !== index);
                    setFormData({
                      ...formData,
                      reminders: newRem.length > 0 ? newRem : [{ date: '', time: '08:00' }],
                    });
                  }}
                >
                  <DeleteOutline />
                </IconButton>
              </Grid>
            </Grid>
          ))}

          <Button
            variant="outlined"
            startIcon={<AddIcon />}
            fullWidth
            onClick={() =>
              setFormData({
                ...formData,
                reminders: [...(formData.reminders || []), { date: '', time: '08:00' }],
              })
            }
            sx={{ mt: 2 }}
          >
            Add Another Reminder
          </Button>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setOpenModal(false)}>Cancel</Button>
          <Button variant="contained" color="primary" onClick={handleSubmit}>
            {editId ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>

      {role === 'admin' && (
        <Fab
          color="primary"
          aria-label="add new item"
          sx={{ position: 'fixed', bottom: 32, right: 32, zIndex: 1000 }}
          onClick={() => {
            resetForm();
            setOpenModal(true);
          }}
        >
          <AddIcon />
        </Fab>
      )}
    </Container>
  );
};

export default ReminderList;