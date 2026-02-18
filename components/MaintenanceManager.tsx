// components/MaintenanceManager.tsx
'use client';

import React, { useMemo, useState } from 'react';
import { 
  Box, Typography, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, Paper, LinearProgress, Chip, TableSortLabel, Stack 
} from '@mui/material';

export default function MaintenanceManager({ vehicles }: { vehicles: any[] }) {
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [orderBy, setOrderBy] = useState('kmRemaining');

  // --- LOGIKA PENGOLAHAN DATA ---
  const processedData = useMemo(() => {
    return vehicles.map(v => {
      const interval = 10000; // Servis tiap 10rb km
      const currentOdo = v.odometer || 0;
      const nextService = Math.ceil((currentOdo + 1) / interval) * interval;
      const kmRemaining = nextService - currentOdo;
      
      let status = 'GOOD';
      if (kmRemaining < 500) status = 'CRITICAL';
      else if (kmRemaining < 1500) status = 'WARNING';

      return { ...v, kmRemaining, nextService, status };
    })
    .sort((a, b) => {
      const isAsc = order === 'asc';
      if (a[orderBy] < b[orderBy]) return isAsc ? -1 : 1;
      if (a[orderBy] > b[orderBy]) return isAsc ? 1 : -1;
      return 0;
    });
  }, [vehicles, order, orderBy]);

  const handleRequestSort = (property: string) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  return (
    <Box sx={{ p: 6 }}> {/* KONSISTEN: p: 6 */}
      
      {/* HEADER SECTION */}
      <Box sx={{ mb: 5 }}> {/* KONSISTEN: mb: 5 */}
        <Typography variant="h4" sx={{ fontWeight: 800, color: '#1a1a1a', letterSpacing: '-0.05em', mb: 1, fontFamily: "'Inter', sans-serif" }}>
          Kondisi Armada
        </Typography>
        <Typography variant="body2" sx={{ color: '#636e72', fontWeight: 500 }}>
          Daftar kesehatan unit berdasarkan sisa kilometer menuju servis berikutnya.
        </Typography>
      </Box>

      {/* HEALTH TABLE */}
      <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #f2f2f2', borderRadius: '16px', overflow: 'hidden' }}>
        <Table>
          <TableHead sx={{ bgcolor: '#fafafa' }}>
            <TableRow>
              {[
                { id: 'internalCode', label: 'Unit' },
                { id: 'licensePlate', label: 'Plat' },
                { id: 'odometer', label: 'Odometer' },
                { id: 'nextService', label: 'Target Servis' },
                { id: 'kmRemaining', label: 'Kondisi / Sisa KM' },
                { id: 'status', label: 'Status' }
              ].map((col) => (
                <TableCell key={col.id} sx={{ py: 2 }}>
                  <TableSortLabel
                    active={orderBy === col.id}
                    direction={orderBy === col.id ? order : 'asc'}
                    onClick={() => handleRequestSort(col.id)}
                    sx={{ color: '#a0a0a0 !important', fontWeight: 600, fontSize: '0.7rem', textTransform: 'uppercase' }}
                  >
                    {col.label}
                  </TableSortLabel>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {processedData.map((v) => {
              const barColor = v.status === 'CRITICAL' ? '#d63031' : v.status === 'WARNING' ? '#f39c12' : '#257942';
              const progress = 100 - ((v.kmRemaining / 10000) * 100);

              return (
                <TableRow key={v.id} sx={{ '&:hover': { bgcolor: '#f9fafb' } }}>
                  <TableCell sx={{ fontWeight: 600, color: '#1a1a1a' }}>{v.internalCode}</TableCell>
                  <TableCell sx={{ color: '#5f6368' }}>{v.licensePlate}</TableCell>
                  <TableCell sx={{ color: '#5f6368' }}>{v.odometer?.toLocaleString()} km</TableCell>
                  <TableCell sx={{ color: '#5f6368', fontWeight: 500 }}>{v.nextService.toLocaleString()} km</TableCell>
                  
                  {/* KOLOM PROGRESS YANG INTUITIF */}
                  <TableCell sx={{ minWidth: '200px' }}>
                    <Box sx={{ width: '100%' }}>
                      <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                        <Typography variant="caption" sx={{ fontWeight: 700, color: barColor }}>
                          {v.kmRemaining.toLocaleString()} km lagi
                        </Typography>
                      </Stack>
                      <LinearProgress 
                        variant="determinate" 
                        value={Math.max(progress, 5)} 
                        sx={{ 
                          height: 6, borderRadius: 3, bgcolor: '#f0f0f0',
                          '& .MuiLinearProgress-bar': { bgcolor: barColor, borderRadius: 3 }
                        }} 
                      />
                    </Box>
                  </TableCell>

                  <TableCell>
                    <Chip 
                      label={v.status} 
                      size="small" 
                      sx={{ 
                        fontSize: '0.65rem', fontWeight: 700, borderRadius: '6px',
                        bgcolor: v.status === 'GOOD' ? '#effaf3' : v.status === 'WARNING' ? '#fff9eb' : '#fff5f5',
                        color: barColor
                      }} 
                    />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}