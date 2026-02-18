'use server';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

const APPSHEET_APP_ID = 'a92a66e3-bcd8-496d-8f7a-b1d4541820fc';
const APPSHEET_ACCESS_KEY = 'V2-cxRpT-RsvLa-Ab4Z1-6dPeW-pyoww-rfJ73-UpTOZ-0qGYM';

export async function syncFromAppSheetNative() {
    try {
        const TABLE_NAME = 'Database';
        const response = await fetch(`https://api.appsheet.com/api/v1/apps/${APPSHEET_APP_ID}/tables/${TABLE_NAME}/Action`, {
            method: 'POST',
            headers: { 'ApplicationAccessKey': APPSHEET_ACCESS_KEY, 'Content-Type': 'application/json' },
            body: JSON.stringify({ Action: "Find", Properties: { Locale: "en-US" }, Rows: [] })
        });

        const data = await response.json();
        if (!Array.isArray(data)) return 0;

        // --- LOGIKA AMBIL DATA TERBARU ---
        // Kita urutkan data berdasarkan KM Scan IN dari yang terbesar ke terkecil
        const sortedData = data.sort((a, b) => 
            (parseInt(b['KM Scan IN']) || 0) - (parseInt(a['KM Scan IN']) || 0)
        );

        const processedNopols = new Set();
        let updatedCount = 0;

        for (const row of sortedData) {
            const rawNopol = String(row['Nopol'] || '').replace(/\s/g, ''); // Hapus spasi
            const kmTerbaru = parseInt(row['KM Scan IN']) || 0;

            // Kalau Nopol ini sudah diproses (berarti itu yang terbaru), lewati sisanya
            if (processedNopols.has(rawNopol)) continue;

            if (rawNopol && kmTerbaru > 0) {
                const result = await prisma.vehicle.updateMany({
                    where: { licensePlate: { contains: rawNopol, mode: 'insensitive' } },
                    data: { odometer: kmTerbaru }
                });
                
                if (result.count > 0) {
                    processedNopols.add(rawNopol);
                    updatedCount++;
                }
            }
        }

        revalidatePath('/');
        return updatedCount;
    } catch (error) {
        console.error("SYNC ERROR:", error);
        return 0;
    }
}

// FIX FUNGSI ADD: Pastikan menerima objek data, bukan FormData mentah
export async function addVehicle(data: any) {
    try {
        const result = await prisma.vehicle.create({
            data: {
                internalCode: data.internalCode,
                licensePlate: data.licensePlate,
                brand: data.brand || '',
                model: data.model || '',
                year: parseInt(data.year) || 0,
                type: data.type || '',
                odometer: parseInt(data.odometer) || 0,
                lastServiceOdo: parseInt(data.lastServiceOdo) || 0,
                status: data.status || 'AVAILABLE',
            },
        });
        revalidatePath('/');
        return result;
    } catch (err) {
        console.error("Gagal Add Vehicle:", err);
        throw new Error("Gagal simpan data");
    }
}

// 2. UPDATE DATA ARMADA
export async function updateVehicle(id: string, formData: any) {
    await prisma.vehicle.update({
        where: { id },
        data: {
            internalCode: formData.internalCode,
            licensePlate: formData.licensePlate,
            brand: formData.brand,
            model: formData.model,
            year: parseInt(formData.year) || 0,
            type: formData.type,
            odometer: parseInt(formData.odometer) || 0,
            lastServiceOdo: parseInt(formData.lastServiceOdo) || 0, // Update data servis terakhir
            status: formData.status,
        },
    });
    revalidatePath('/');
    revalidatePath('/maintenance');
}

// 3. HAPUS ARMADA
export async function deleteVehicle(id: string) {
    await prisma.vehicle.delete({
        where: { id },
    });
    revalidatePath('/');
    revalidatePath('/maintenance');
}

// app/actions.ts

export async function importVehicles(data: any[]) {
    try {
        const vehiclesToCreate = data.map((item) => ({
            internalCode: String(item.internalCode || '').trim(),
            licensePlate: String(item.licensePlate || '').trim(),
            brand: String(item.brand || ''),
            model: String(item.model || ''),
            year: Number(item.year) || 0,
            type: String(item.type || ''),
            odometer: Number(item.odometer) || 0,
            // Pastikan angka murni dan tidak undefined
            lastServiceOdo: Number(item.lastServiceOdo) || 0,
            status: String(item.status || 'AVAILABLE').toUpperCase().trim(),
        }));

        // Cek jika data kosong untuk menghindari error pemanggilan
        if (vehiclesToCreate.length === 0) return 0;

        const result = await prisma.vehicle.createMany({
            data: vehiclesToCreate,
            skipDuplicates: true,
        });

        revalidatePath('/');
        revalidatePath('/maintenance');
        return result.count;
    } catch (error) {
        console.error("DATABASE ERROR:", error);
        throw new Error("Gagal menyimpan ke database. Pastikan Prisma Client sudah sinkron.");
    }
}