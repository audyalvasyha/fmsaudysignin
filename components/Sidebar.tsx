// components/Sidebar.tsx
'use client';

import React from 'react';
import { 
  Box, Drawer, List, ListItem, ListItemButton, ListItemIcon, 
  ListItemText, Typography, Divider 
} from '@mui/material';
import { 
  SpaceDashboardOutlined, 
  SettingsOutlined,
  BuildOutlined // Ikon baru untuk Maintenance
} from '@mui/icons-material';
import { usePathname, useRouter } from 'next/navigation';

const drawerWidth = 280;

const menuItems = [
  { text: 'Overview Vehicles', icon: <SpaceDashboardOutlined />, path: '/' },
  { text: 'Kondisi Armada', icon: <BuildOutlined />, path: '/maintenance' }, // Menu baru
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        [`& .MuiDrawer-paper`]: { 
          width: drawerWidth, 
          boxSizing: 'border-box',
          borderRight: '1px solid #f2f2f2',
          background: '#ffffff',
          elevation: 0,
        },
      }}
    >
      <Box sx={{ p: 3, mt: 3, mb: 1 }}> 
        <Typography variant="h6" sx={{ fontWeight: 800, color: '#1a1a1a', letterSpacing: '-0.05em', fontFamily: "'Inter', sans-serif" }}>
          @audysignin
        </Typography>
        <Typography variant="caption" sx={{ color: '#a0a0a0', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', fontSize: '0.6rem' }}>
          Fleet System
        </Typography>
      </Box>

      <List sx={{ px: 2, mt: 1 }}>
        {menuItems.map((item) => {
          const isActive = pathname === item.path;
          return (
            <ListItem key={item.text} disablePadding sx={{ mb: 1 }}>
              <ListItemButton 
                onClick={() => router.push(item.path)}
                sx={{
                  py: 1.5,
                  px: 2,
                  borderRadius: '12px',
                  bgcolor: isActive ? '#f8f9fa' : 'transparent',
                  transition: 'all 0.2s ease',
                  '&:hover': { bgcolor: '#f8f9fa' },
                }}
              >
                <ListItemIcon sx={{ minWidth: 38, color: isActive ? '#1a1a1a' : '#b0b0b0' }}>
                  {React.cloneElement(item.icon as React.ReactElement<any>, { sx: { fontSize: '1.2rem' } })}
                </ListItemIcon>
                <ListItemText 
                  primary={item.text} 
                  primaryTypographyProps={{ 
                    fontSize: '0.88rem', 
                    fontWeight: 500, // Konsisten: Nggak bold saat aktif
                    color: isActive ? '#1a1a1a' : '#5f6368', 
                    letterSpacing: '-0.01em'
                  }} 
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Box sx={{ mt: 'auto', p: 2, mb: 3 }}>
        <Divider sx={{ mb: 2, borderColor: '#f8f9fa' }} />
        <ListItemButton 
          onClick={() => router.push('/settings')}
          sx={{ borderRadius: '12px', py: 1.5, px: 2, bgcolor: pathname === '/settings' ? '#f8f9fa' : 'transparent' }}
        >
          <ListItemIcon sx={{ minWidth: 38, color: pathname === '/settings' ? '#1a1a1a' : '#b0b0b0' }}>
            <SettingsOutlined sx={{ fontSize: '1.1rem' }} />
          </ListItemIcon>
          <ListItemText 
            primary="Settings" 
            primaryTypographyProps={{ fontSize: '0.85rem', color: pathname === '/settings' ? '#1a1a1a' : '#5f6368', fontWeight: 500 }} 
          />
        </ListItemButton>
      </Box>
    </Drawer>
  );
}