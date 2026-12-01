import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const createFertilizerSchema = z.object({
  code: z.string().trim().min(2, "Kode pupuk minimal 2 karakter.").toUpperCase(),
  name: z.string().trim().min(3, "Nama pupuk wajib diisi."),
  hetPrice: z.coerce.number().int().positive("Harga HET harus lebih dari Rp0."),
  unit: z.string().trim().min(2).default("Sak (50kg)"),
});

const updateFertilizerSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(3, "Nama pupuk wajib diisi."),
  hetPrice: z.coerce.number().int().positive("Harga HET harus lebih dari Rp0."),
  unit: z.string().trim().min(2),
});

export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN_DINAS") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const fertilizers = await prisma.fertilizer.findMany({
    orderBy: { code: "asc" },
  });

  return NextResponse.json({ fertilizers });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN_DINAS") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = createFertilizerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data pupuk tidak valid." },
        { status: 400 }
      );
    }

    const exists = await prisma.fertilizer.findUnique({
      where: { code: parsed.data.code },
      select: { id: true },
    });
    if (exists) {
      return NextResponse.json(
        { error: `Kode pupuk ${parsed.data.code} sudah terdaftar.` },
        { status: 409 }
      );
    }

    const fertilizer = await prisma.fertilizer.create({
      data: parsed.data,
    });

    return NextResponse.json({ fertilizer }, { status: 201 });
  } catch (err) {
    console.error("Error creating fertilizer:", err);
    return NextResponse.json(
      { error: "Gagal menambahkan jenis pupuk." },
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
    const parsed = updateFertilizerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data pembaruan HET tidak valid." },
        { status: 400 }
      );
    }

    const { id, name, hetPrice, unit } = parsed.data;
    const fertilizer = await prisma.fertilizer.update({
      where: { id },
      data: { name, hetPrice, unit },
    });

    return NextResponse.json({ fertilizer });
  } catch (err) {
    console.error("Error updating fertilizer:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui harga HET pupuk." },
      { status: 500 }
    );
  }
}
