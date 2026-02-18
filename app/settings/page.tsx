// app/settings/page.tsx
'use client';

import React from 'react';
import { Box, Typography, Paper, TextField, Button, Divider, Stack, Switch, FormControlLabel } from '@mui/material';

export default function SettingsPage() {
  return (
    <Box sx={{ p: 6 }}> {/* KONSISTEN: Padding Wrapper */}
      
      <Box sx={{ mb: 5 }}> {/* KONSISTEN: mb: 5 */}
        <Typography 
          variant="h4" 
          sx={{ fontWeight: 800, color: '#1a1a1a', letterSpacing: '-0.05em', mb: 1, fontFamily: "'Inter', sans-serif" }}
        >
          Settings
        </Typography>
        <Typography variant="body2" sx={{ color: '#636e72', fontWeight: 500 }}>
          Kelola profil dan konfigurasi sistem @audysignin Anda.
        </Typography>
      </Box>

      <Stack spacing={4} sx={{ width: '100%', maxWidth: '900px' }}>
        <Paper elevation={0} sx={{ p: 4, border: '1px solid #f2f2f2', borderRadius: '16px' }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 3, color: '#1a1a1a' }}>Profile Admin</Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
            <TextField label="Nama Lengkap" fullWidth defaultValue="Audy Admin" size="small" InputLabelProps={{ shrink: true }} />
            <TextField label="Email" fullWidth defaultValue="admin@audysignin.com" size="small" InputLabelProps={{ shrink: true }} />
          </Box>
          <Button variant="contained" disableElevation sx={{ mt: 4, bgcolor: '#1a1a1a', textTransform: 'none', borderRadius: '10px', px: 3 }}>Update Profile</Button>
        </Paper>

        <Paper elevation={0} sx={{ p: 4, border: '1px solid #f2f2f2', borderRadius: '16px' }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1, color: '#1a1a1a' }}>Konfigurasi Armada</Typography>
          <Typography variant="caption" sx={{ color: '#a0a0a0', mb: 3, display: 'block' }}>Preferensi otomatisasi sistem.</Typography>
          <Stack spacing={2}>
            <FormControlLabel
              control={<Switch defaultChecked sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#1a1a1a' }, '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#1a1a1a' } }} />}
              label={<Typography sx={{ fontSize: '0.88rem', fontWeight: 500 }}>{"Aktifkan Peringatan Servis (Odometer > 10rb km)"}</Typography>}
            />
            <Divider sx={{ borderColor: '#f8f9fa' }} />
            <FormControlLabel
              control={<Switch sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#1a1a1a' } }} />}
              label={<Typography sx={{ fontSize: '0.88rem', fontWeight: 500 }}>Mode Gelap (Dark Mode)</Typography>}
            />
          </Stack>
        </Paper>
      </Stack>
    </Box>
  );
}