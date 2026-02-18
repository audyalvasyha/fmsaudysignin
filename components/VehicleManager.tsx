'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  Box, Typography, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Chip, Button, Dialog, DialogTitle,
  DialogContent, DialogContentText, TextField, DialogActions, IconButton,
  Stack, InputAdornment, TableSortLabel
} from '@mui/material';
import {
  EditOutlined, DeleteOutline, Add, FileUploadOutlined,
  DownloadOutlined, SearchOutlined, LocalShippingOutlined,
  CheckCircleOutline, HighlightOffOutlined, SyncOutlined,
  CloudDoneOutlined
} from '@mui/icons-material';
import { addVehicle, updateVehicle, deleteVehicle, importVehicles, syncFromAppSheetNative } from '@/app/actions';
import * as XLSX from 'xlsx';

export default function VehicleManager({ initialData }: { initialData: any[] }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  // --- 1. STATE MANAGEMENT ---
  const [open, setOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<any>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [vehicleToDelete, setVehicleToDelete] = useState<any>(null);
  const [search, setSearch] = useState('');
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [orderBy, setOrderBy] = useState('internalCode');
  const [isSyncing, setIsSyncing] = useState(false);

  // --- AUTO-SYNC DATA APPSHEET ---
  useEffect(() => {
    const autoSync = async () => {
      setIsSyncing(true);
      try {
        await syncFromAppSheetNative();
      } catch (err) {
        console.error("Auto-sync gagal:", err);
      } finally {
        setIsSyncing(false);
      }
    };
    if (mounted) autoSync();
  }, [mounted]);

  // --- 2. LOGIKA STATISTIK ---
  const stats = useMemo(() => {
    const total = initialData.length;
    const available = initialData.filter(v => v.status === 'AVAILABLE').length;
    const inactive = total - available;
    return { total, available, inactive };
  }, [initialData]);

  // --- 3. LOGIKA FILTER & SORTING ---
  const filteredVehicles = useMemo(() => {
    return initialData
      .filter((v) =>
        (v.licensePlate?.toLowerCase() || "").includes(search.toLowerCase()) ||
        (v.internalCode?.toLowerCase() || "").includes(search.toLowerCase())
      )
      .sort((a, b) => {
        const isAsc = order === 'asc';
        if (a[orderBy] < b[orderBy]) return isAsc ? -1 : 1;
        if (a[orderBy] > b[orderBy]) return isAsc ? 1 : -1;
        return 0;
      });
  }, [initialData, search, order, orderBy]);

  const handleRequestSort = (property: string) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  // --- 4. HANDLER FUNCTIONS ---
  const handleOpen = (v = null) => { setSelectedVehicle(v); setOpen(true); };
  const handleClose = () => { setSelectedVehicle(null); setOpen(false); };
  
  const handleDeleteClick = (v: any) => { setVehicleToDelete(v); setDeleteDialogOpen(true); };
  const handleConfirmDelete = async () => {
    if (vehicleToDelete) {
      await deleteVehicle(vehicleToDelete.id);
      setDeleteDialogOpen(false);
      setVehicleToDelete(null);
    }
  };

  // FUNGSI DOWNLOAD TEMPLATE (YANG TADI HILANG)
  const downloadTemplate = () => {
    const templateData = [{ internalCode: 'TDB001', licensePlate: 'B 1234 ABC', brand: 'HINO', model: '136MD', year: 2024, type: '6R', status: 'AVAILABLE', odometer: 0 }];
    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    XLSX.writeFile(wb, "Template_Fleet.xlsx");
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const bstr = event.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const rawData = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
        const cleanData = rawData.map((item: any) => {
          const getVal = (keys: string[]) => {
            const foundKey = Object.keys(item).find(k => keys.includes(k.toLowerCase().trim()));
            return foundKey ? item[foundKey] : null;
          };
          return {
            internalCode: String(getVal(['internalcode', 'kode internal', 'code']) || '').trim(),
            licensePlate: String(getVal(['licenseplate', 'plat nomor', 'plate']) || '').trim(),
            brand: String(getVal(['brand', 'merek']) || '').trim(),
            model: String(getVal(['model']) || '').trim(),
            year: Number(getVal(['year', 'tahun'])) || 0,
            type: String(getVal(['type', 'tipe']) || '').trim(),
            odometer: Number(getVal(['odometer'])) || 0,
            lastServiceOdo: Number(getVal(['lastserviceodo', 'servis terakhir', 'odo servis'])) || 0,
            status: String(getVal(['status']) || 'AVAILABLE').toUpperCase().trim(),
          };
        });
        await importVehicles(JSON.parse(JSON.stringify(cleanData)));
        alert(`Berhasil mengimpor armada @audysignin!`);
        e.target.value = '';
      } catch (err: any) { alert(`Gagal: ${err.message}`); }
    };
    reader.readAsBinaryString(file);
  };

  if (!mounted) return null;

  return (
    <Box sx={{ p: 6 }}> {/* KONSISTEN: p: 6 */}
      
      {/* HEADER SECTION */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 5 }}> {/* KONSISTEN: mb: 5 */}
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#1a1a1a', letterSpacing: '-0.05em', mb: 1 }}>Fleet Overview</Typography>
          <Typography variant="body2" sx={{ color: '#636e72', fontWeight: 500 }}>Kelola unit operasional @audysignin.</Typography>
        </Box>
        <Stack direction="row" spacing={1.5}>
          {/* TOMBOL TEMPLATE (SUDAH BALIK) */}
          <Button variant="outlined" startIcon={<DownloadOutlined />} onClick={downloadTemplate} sx={{ color: '#636e72', borderColor: '#f2f2f2', borderRadius: '10px', textTransform: 'none' }}>Template</Button>
          
          <Button variant="outlined" startIcon={<FileUploadOutlined />} component="label" sx={{ color: '#636e72', borderColor: '#f2f2f2', borderRadius: '10px', textTransform: 'none' }}>
            Import <input type="file" hidden accept=".xlsx, .xls, .csv" onChange={handleImport} />
          </Button>
          
          <Button variant="contained" disableElevation startIcon={<Add />} onClick={() => handleOpen()} sx={{ bgcolor: '#1a1a1a', borderRadius: '10px', textTransform: 'none', px: 3 }}>Add Vehicle</Button>
        </Stack>
      </Box>

      {/* SUMMARY CARDS */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' }, gap: 3, mb: 5 }}>
        {[
          { label: 'Total Armada', value: stats.total, icon: <LocalShippingOutlined />, color: '#1a1a1a' },
          { label: 'Tersedia', value: stats.available, icon: <CheckCircleOutline />, color: '#257942' },
          { label: 'Tidak Aktif', value: stats.inactive, icon: <HighlightOffOutlined />, color: '#d63031' },
        ].map((card, idx) => (
          <Paper key={idx} elevation={0} sx={{ p: 3, border: '1px solid #f2f2f2', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ p: 1.5, borderRadius: '12px', bgcolor: '#fafafa', color: card.color }}>{card.icon}</Box>
            <Box>
              <Typography variant="caption" sx={{ color: '#a0a0a0', fontWeight: 600, textTransform: 'uppercase' }}>{card.label}</Typography>
              <Typography variant="h5" sx={{ fontWeight: 800 }}>{card.value} Unit</Typography>
            </Box>
          </Paper>
        ))}
      </Box>

      {/* SEARCH & SYNC */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <TextField
          placeholder="Cari Plat Nomor..."
          size="small"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ width: '400px', '& .MuiOutlinedInput-root': { borderRadius: '12px', bgcolor: '#fafafa' } }}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchOutlined /></InputAdornment> }}
        />
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {isSyncing ? <SyncOutlined sx={{ fontSize: 18, color: '#0984e3', animation: 'spin 2s linear infinite' }} /> : <CloudDoneOutlined sx={{ fontSize: 18, color: '#00b894' }} />}
          <Typography variant="caption" sx={{ fontWeight: 700, color: isSyncing ? '#0984e3' : '#00b894' }}>{isSyncing ? 'SYNCING...' : 'APPSHEET CONNECTED'}</Typography>
        </Box>
      </Box>

      {/* TABLE */}
      <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #f2f2f2', borderRadius: '16px', overflow: 'hidden' }}>
        <Table>
          <TableHead sx={{ bgcolor: '#fafafa' }}>
            <TableRow>
              {['internalCode', 'licensePlate', 'brand', 'year', 'odometer', 'status'].map((id) => (
                <TableCell key={id}>
                  <TableSortLabel active={orderBy === id} direction={orderBy === id ? order : 'asc'} onClick={() => handleRequestSort(id)} sx={{ fontWeight: 700, fontSize: '0.7rem' }}>{id.toUpperCase()}</TableSortLabel>
                </TableCell>
              ))}
              <TableCell align="right"></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredVehicles.map((v) => (
              <TableRow key={v.id} sx={{ '&:hover': { bgcolor: '#f9fafb' } }}>
                <TableCell sx={{ fontWeight: 600 }}>{v.internalCode}</TableCell>
                <TableCell>{v.licensePlate}</TableCell>
                <TableCell>{v.brand} {v.model}</TableCell>
                <TableCell>{v.year}</TableCell>
                <TableCell>{v.odometer?.toLocaleString()} km</TableCell>
                <TableCell><Chip label={v.status} size="small" sx={{ borderRadius: '8px', fontWeight: 700, bgcolor: v.status === 'AVAILABLE' ? '#effaf3' : '#fff9eb', color: v.status === 'AVAILABLE' ? '#257942' : '#946c00' }} /></TableCell>
                <TableCell align="right">
                  <IconButton onClick={() => handleOpen(v)}><EditOutlined fontSize="small" /></IconButton>
                  <IconButton onClick={() => handleDeleteClick(v)} sx={{ color: '#d63031' }}><DeleteOutline fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* DIALOG ADD/EDIT */}
      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: '20px' } }}>
        <form onSubmit={async (e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          const data = Object.fromEntries(fd.entries());
          selectedVehicle ? await updateVehicle(selectedVehicle.id, data) : await addVehicle(data);
          handleClose();
        }}>
          <DialogTitle sx={{ fontWeight: 800 }}>{selectedVehicle ? 'Edit Armada' : 'Tambah Armada Baru'}</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <Stack direction="row" spacing={2}>
                <TextField name="internalCode" label="Kode Internal" fullWidth required defaultValue={selectedVehicle?.internalCode} />
                <TextField name="licensePlate" label="Plat Nomor" fullWidth required defaultValue={selectedVehicle?.licensePlate} />
              </Stack>
              <Stack direction="row" spacing={2}>
                <TextField name="brand" label="Brand" fullWidth defaultValue={selectedVehicle?.brand} />
                <TextField name="model" label="Model" fullWidth defaultValue={selectedVehicle?.model} />
              </Stack>
              <Stack direction="row" spacing={2}>
                <TextField name="odometer" label="Odo Aktual" type="number" fullWidth defaultValue={selectedVehicle?.odometer} />
                <TextField name="lastServiceOdo" label="Odo Servis Terakhir" type="number" fullWidth defaultValue={selectedVehicle?.lastServiceOdo} />
              </Stack>
              <TextField select name="status" label="Status" fullWidth defaultValue={selectedVehicle?.status || 'AVAILABLE'} SelectProps={{ native: true }}>
                <option value="AVAILABLE">AVAILABLE</option>
                <option value="INACTIVE">INACTIVE</option>
              </TextField>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={handleClose}>Batal</Button>
            <Button type="submit" variant="contained" sx={{ bgcolor: '#1a1a1a', borderRadius: '10px' }}>Simpan</Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* DIALOG DELETE */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle sx={{ fontWeight: 800 }}>Hapus Unit?</DialogTitle>
        <DialogContent><DialogContentText>Armada <b>{vehicleToDelete?.internalCode}</b> akan dihapus permanen.</DialogContentText></DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setDeleteDialogOpen(false)}>Batal</Button>
          <Button onClick={handleConfirmDelete} variant="contained" color="error">Hapus</Button>
        </DialogActions>
      </Dialog>

      <style jsx global>{` @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } } `}</style>
    </Box>
  );
}