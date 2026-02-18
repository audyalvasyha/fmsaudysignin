// app/page.tsx
import { prisma } from '@/lib/prisma';
import VehicleManager from '@/components/VehicleManager';

export default async function Home() {
  const vehicles = await prisma.vehicle.findMany({
    orderBy: { internalCode: 'asc' }
  });

  // Langsung panggil komponennya, biarkan p: 6 di dalam yang bekerja
  return <VehicleManager initialData={vehicles} />;
}