import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ACTIVE_SEASON, generateFarmerQrToken } from "@/lib/format";

const quotaEntrySchema = z.object({
  fertilizerId: z.string().min(1),
  allocatedQty: z.coerce.number().int().min(0, "Alokasi kuota tidak boleh negatif."),
});

const createFarmerSchema = z.object({
  nik: z.string().regex(/^\d{16}$/, "NIK harus terdiri dari tepat 16 digit angka."),
  fullName: z.string().trim().min(2, "Nama lengkap wajib diisi."),
  village: z.string().trim().min(2, "Desa wajib diisi."),
  district: z.string().trim().min(2, "Kecamatan wajib diisi."),
  landAreaHa: z.coerce.number().positive("Luas lahan harus lebih dari 0 Ha."),
  commodity: z.string().trim().min(2, "Komoditas wajib diisi."),
  quotas: z.array(quotaEntrySchema).default([]),
});

const updateFarmerSchema = z.object({
  id: z.string().min(1),
  fullName: z.string().trim().min(2, "Nama lengkap wajib diisi."),
  village: z.string().trim().min(2, "Desa wajib diisi."),
  district: z.string().trim().min(2, "Kecamatan wajib diisi."),
  landAreaHa: z.coerce.number().positive("Luas lahan harus lebih dari 0 Ha."),
  commodity: z.string().trim().min(2, "Komoditas wajib diisi."),
  quotas: z.array(quotaEntrySchema).default([]),
});

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN_DINAS") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const q = (request.nextUrl.searchParams.get("q") ?? "").trim();
  const village = (request.nextUrl.searchParams.get("village") ?? "").trim();

  const [farmers, fertilizers, allVillages] = await Promise.all([
    prisma.farmer.findMany({
      where: {
        ...(village ? { village } : {}),
        ...(q
          ? {
              OR: [
                { nik: { contains: q, mode: "insensitive" } },
                { fullName: { contains: q, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: {
        quotas: {
          where: { seasonYear: ACTIVE_SEASON },
          include: {
            fertilizer: { select: { id: true, code: true, name: true } },
          },
          orderBy: { fertilizer: { code: "asc" } },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.fertilizer.findMany({
      orderBy: { code: "asc" },
      select: { id: true, code: true, name: true, unit: true },
    }),
    prisma.farmer.findMany({
      select: { village: true },
      distinct: ["village"],
      orderBy: { village: "asc" },
    }),
  ]);

  return NextResponse.json({
    seasonYear: ACTIVE_SEASON,
    farmers,
    fertilizers,
    villages: allVillages.map((v) => v.village),
  });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN_DINAS") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = createFarmerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data petani tidak valid." },
        { status: 400 }
      );
    }

    const existing = await prisma.farmer.findUnique({
      where: { nik: parsed.data.nik },
      select: { id: true },
    });
    if (existing) {
      return NextResponse.json(
        { error: "NIK tersebut sudah terdaftar di sistem e-RDKK." },
        { status: 409 }
      );
    }

    const farmer = await prisma.$transaction(async (tx) => {
      const created = await tx.farmer.create({
        data: {
          nik: parsed.data.nik,
          qrToken: generateFarmerQrToken(parsed.data.village),
          fullName: parsed.data.fullName,
          village: parsed.data.village,
          district: parsed.data.district,
          landAreaHa: parsed.data.landAreaHa,
          commodity: parsed.data.commodity,
        },
      });

      for (const q of parsed.data.quotas) {
        await tx.farmerQuota.upsert({
          where: {
            farmerId_fertilizerId_seasonYear: {
              farmerId: created.id,
              fertilizerId: q.fertilizerId,
              seasonYear: ACTIVE_SEASON,
            },
          },
          update: { allocatedQty: q.allocatedQty },
          create: {
            farmerId: created.id,
            fertilizerId: q.fertilizerId,
            seasonYear: ACTIVE_SEASON,
            allocatedQty: q.allocatedQty,
            redeemedQty: 0,
          },
        });
      }

      return tx.farmer.findUnique({
        where: { id: created.id },
        include: {
          quotas: {
            where: { seasonYear: ACTIVE_SEASON },
            include: { fertilizer: { select: { id: true, code: true, name: true } } },
          },
        },
      });
    });

    return NextResponse.json({ farmer }, { status: 201 });
  } catch (err) {
    console.error("Error creating farmer:", err);
    return NextResponse.json(
      { error: "Gagal menambahkan data petani." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN_DINAS") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = updateFarmerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data pembaruan petani tidak valid." },
        { status: 400 }
      );
    }

    const farmer = await prisma.$transaction(async (tx) => {
      await tx.farmer.update({
        where: { id: parsed.data.id },
        data: {
          fullName: parsed.data.fullName,
          village: parsed.data.village,
          district: parsed.data.district,
          landAreaHa: parsed.data.landAreaHa,
          commodity: parsed.data.commodity,
        },
      });

      for (const q of parsed.data.quotas) {
        const existingQuota = await tx.farmerQuota.findUnique({
          where: {
            farmerId_fertilizerId_seasonYear: {
              farmerId: parsed.data.id,
              fertilizerId: q.fertilizerId,
              seasonYear: ACTIVE_SEASON,
            },
          },
        });

        if (existingQuota && q.allocatedQty < existingQuota.redeemedQty) {
          throw new Error(
            `Alokasi kuota tidak boleh lebih kecil dari jumlah yang sudah ditebus (${existingQuota.redeemedQty} kg).`
          );
        }

        await tx.farmerQuota.upsert({
          where: {
            farmerId_fertilizerId_seasonYear: {
              farmerId: parsed.data.id,
              fertilizerId: q.fertilizerId,
              seasonYear: ACTIVE_SEASON,
            },
          },
          update: { allocatedQty: q.allocatedQty },
          create: {
            farmerId: parsed.data.id,
            fertilizerId: q.fertilizerId,
            seasonYear: ACTIVE_SEASON,
            allocatedQty: q.allocatedQty,
            redeemedQty: 0,
          },
        });
      }

      return tx.farmer.findUnique({
        where: { id: parsed.data.id },
        include: {
          quotas: {
            where: { seasonYear: ACTIVE_SEASON },
            include: { fertilizer: { select: { id: true, code: true, name: true } } },
          },
        },
      });
    });

    return NextResponse.json({ farmer });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Gagal memperbarui petani.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
