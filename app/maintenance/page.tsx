// app/maintenance/page.tsx
import { prisma } from '@/lib/prisma';
import MaintenanceManager from '@/components/MaintenanceManager';

export default async function MaintenancePage() {
  // Ambil data kendaraan langsung dari database
  const vehicles = await prisma.vehicle.findMany({
    orderBy: { odometer: 'desc' } // Urutkan dari yang kilometernya paling tinggi
  });

  return <MaintenanceManager vehicles={vehicles} />;
}