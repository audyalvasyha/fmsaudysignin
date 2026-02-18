// app/layout.tsx
import './globals.css';
import Providers from './providers';
import Sidebar from '@/components/Sidebar';
import { Box } from '@mui/material';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning={true}>
        <Providers>
          <Box sx={{ display: 'flex' }}>
            {/* Navigasi Samping */}
            <Sidebar />

            {/* Area Konten Utama */}
            <Box
              component="main"
              sx={{
                flexGrow: 1,
                bgcolor: '#ffffff',
                minHeight: '100vh',
                // Jangan kasih padding di sini biar tiap page yang nentuin sendiri
              }}
            >
              {children}
            </Box>
          </Box>
        </Providers>
      </body>
    </html>
  );
}