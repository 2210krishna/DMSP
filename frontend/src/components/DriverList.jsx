import React, { useState, useEffect } from 'react';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Button, Chip, TablePagination, CircularProgress } from '@mui/material';
import api from '../api/api.jsx';

const DriverList = () => {
  const [drivers, setDrivers] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [loading, setLoading] = useState(false);
  const [totalElements, setTotalElements] = useState(0);

  const fetchDrivers = async () => {
    setLoading(true);
    const res = await api.get('/api/drivers', {
      params: { page, size: rowsPerPage }
    });
    setDrivers(res.data.content || []);
    setTotalElements(res.data.totalElements);
    setLoading(false);
  };

  useEffect(() => { fetchDrivers(); }, [page, rowsPerPage]);

  const updateDriverStatus = async (id, status) => {
    await api.put(`/api/drivers/${id}/status`, null, { params: { status } });
    fetchDrivers();
  };

  return (
    <Paper sx={{ p: 3 }}>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell>License</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Base Location</TableCell>
              <TableCell>GPS</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={8} align="center"><CircularProgress /></TableCell>
              </TableRow>
            ) : drivers.map(driver => (
              <TableRow key={driver.id}>
                <TableCell>{driver.id}</TableCell>
                <TableCell>{driver.name}</TableCell>
                <TableCell>{driver.phoneNumber}</TableCell>
                <TableCell>{driver.licenseNumber}</TableCell>
                <TableCell>
                  <Chip
                    label={driver.status || 'AVAILABLE'}
                    color={driver.status === 'AVAILABLE' ? 'success' : 'warning'}
                  />
                </TableCell>

                {/* ✅ FIX — show district name from location field */}
                <TableCell>
                  {driver.location || '—'}
                </TableCell>

                {/* GPS coordinates separately */}
                <TableCell>
                  {driver.currentLat && driver.currentLng && (driver.currentLat !== 0 || driver.currentLng !== 0)
                    ? `${driver.currentLat.toFixed(4)}, ${driver.currentLng.toFixed(4)}`
                    : 'No GPS'}
                </TableCell>

                <TableCell>
                  <Button
                    size="small"
                    onClick={() => updateDriverStatus(driver.id, 'AVAILABLE')}
                    disabled={driver.status === 'AVAILABLE'}
                  >
                    Available
                  </Button>
                  <Button
                    size="small" color="error"
                    onClick={() => updateDriverStatus(driver.id, 'ON_TRIP')}
                    sx={{ ml: 1 }}
                    disabled={driver.status === 'ON_TRIP'}
                  >
                    On Trip
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        rowsPerPageOptions={[10, 25, 50]}
        component="div"
        count={totalElements}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={(e, newPage) => setPage(newPage)}
        onRowsPerPageChange={(e) => {
          setRowsPerPage(parseInt(e.target.value));
          setPage(0);
        }}
      />
    </Paper>
  );
};

export default DriverList;