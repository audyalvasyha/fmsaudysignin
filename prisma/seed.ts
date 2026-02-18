// prisma/seed.ts
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const vehicleData = [
    { internalCode: 'TDB000048', licensePlate: 'B 9830 SXS', brand: 'HINO', model: '110SD - BOX', year: 2020, type: '4R', status: 'AVAILABLE', odometer: 272617 },
    { internalCode: 'TDB000157', licensePlate: 'B 9974 SXS', brand: 'HINO', model: '130MD - BOX', year: 2020, type: '6R', status: 'AVAILABLE', odometer: 0 },
    { internalCode: 'TDB000347', licensePlate: 'B 9767 SXT', brand: 'HINO', model: '130MD - BOX', year: 2021, type: '6R', status: 'AVAILABLE', odometer: 166203 },
    { internalCode: 'TDB000349', licensePlate: 'B 9775 SXT', brand: 'HINO', model: '130MD - BOX', year: 2021, type: '6R', status: 'AVAILABLE', odometer: 184270 },
    { internalCode: 'TDB000413', licensePlate: 'B 9928 SXT', brand: 'HINO', model: '110SD - BOX', year: 2022, type: '4R', status: 'AVAILABLE', odometer: 212225 },
    { internalCode: 'TDB000532', licensePlate: 'B 9475 SXU', brand: 'HINO', model: '115SDL - BOX', year: 2022, type: '4D', status: 'AVAILABLE', odometer: 141221 },
    { internalCode: 'TDB000805', licensePlate: 'B 9050 SXV', brand: 'HINO', model: '115SD - BOX', year: 2023, type: '4R', status: 'AVAILABLE', odometer: 83624 },
    { internalCode: 'TDB000856', licensePlate: 'B 9413 SXV', brand: 'HINO', model: '115SDL - BOX', year: 2023, type: '4D', status: 'AVAILABLE', odometer: 141221 },
    { internalCode: 'TDB000899', licensePlate: 'B 9465 SXV', brand: 'HINO', model: '136MDL - BOX', year: 2023, type: '6D', status: 'AVAILABLE', odometer: 82972 },
    { internalCode: 'TDB000901', licensePlate: 'B 9603 SXV', brand: 'ISUZU', model: 'NMR150 - BOX', year: 2023, type: '6R', status: 'AVAILABLE', odometer: 95530 },
    { internalCode: 'TDB000911', licensePlate: 'B 9620 SXV', brand: 'ISUZU', model: 'NMRL150 - BOX', year: 2023, type: '6D', status: 'AVAILABLE', odometer: 105314 },
    { internalCode: 'TDB000948', licensePlate: 'B 9960 SXV', brand: 'HINO', model: '136MD - BOX', year: 2024, type: '6R', status: 'AVAILABLE', odometer: 65498 },
    { internalCode: 'TDB001056', licensePlate: 'B 9067 SXW', brand: 'HINO', model: '136MD - BOX', year: 2024, type: '6R', status: 'AVAILABLE', odometer: 51889 },
    { internalCode: 'TDB001069', licensePlate: 'B 9262 SXW', brand: 'HINO', model: '136MDL- - BOX', year: 2024, type: '6D', status: 'AVAILABLE', odometer: 55008 },
    { internalCode: 'TDB001075', licensePlate: 'B 9245 SXW', brand: 'HINO', model: '136MDL- - BOX', year: 2024, type: '6D', status: 'AVAILABLE', odometer: 52360 },
    { internalCode: 'TDB001148', licensePlate: 'B 9296 SXW', brand: 'HINO', model: '115SD - BOX', year: 2024, type: '4Q', status: 'AVAILABLE', odometer: 40560 },
    { internalCode: 'TDB001149', licensePlate: 'B 9462 SXW', brand: 'HINO', model: '136MD - BOX', year: 2025, type: '6R', status: 'AVAILABLE', odometer: 41747 },
    { internalCode: 'TDB001150', licensePlate: 'B 9451 SXW', brand: 'HINO', model: '136MD - BOX', year: 2025, type: '6R', status: 'AVAILABLE', odometer: 48188 },
    { internalCode: 'TDB001174', licensePlate: 'B 9336 SXW', brand: 'HINO', model: '115SDL - BOX', year: 2024, type: '4D', status: 'AVAILABLE', odometer: 56497 },
    { internalCode: 'TDX001202', licensePlate: 'BM 9193 LN', brand: 'HINO', model: 'B9144TCL - BOX', year: 2018, type: '4D', status: 'AVAILABLE', odometer: 0 },
    { internalCode: 'TDB000066', licensePlate: 'B 9850 SXS', brand: 'HINO', model: '110SDL BOX', year: 2020, type: '4D', status: 'AVAILABLE', odometer: 263185 },
    { internalCode: 'TDB000548', licensePlate: 'B 9399 SXU', brand: 'HINO', model: '136MDL BOX', year: 2022, type: '6D', status: 'AVAILABLE', odometer: 0 },
    { internalCode: 'TDB000357', licensePlate: 'B 9832 SXT', brand: 'HINO', model: '136MDL BOX', year: 2021, type: '6D', status: 'AVAILABLE', odometer: 162231 },
    { internalCode: 'TDB000297', licensePlate: 'B 9700 SXT', brand: 'HINO', model: '130MB-BOX', year: 2021, type: '6R', status: 'INACTIVE', odometer: 191366 },
  ];

  console.log('Sedang memasukkan data armada...');

  for (const v of vehicleData) {
    await prisma.vehicle.upsert({
      where: { licensePlate: v.licensePlate },
      update: v,
      create: v,
    });
  }

  console.log('Berhasil memasukkan ' + vehicleData.length + ' armada.');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });