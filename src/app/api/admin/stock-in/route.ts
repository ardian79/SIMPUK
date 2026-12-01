import { NextRequest, NextResponse } from "next/server";
import { MutationType } from "@prisma/client";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const stockInSchema = z.object({
  kioskId: z.string().min(1, "Pilih kios tujuan."),
  fertilizerId: z.string().min(1, "Pilih jenis pupuk."),
  qty: z.coerce
    .number()
    .int("Jumlah pupuk harus berupa bilangan bulat (kg).")
    .min(1, "Jumlah alokasi stok minimal 1 kg."),
  referenceId: z.string().trim().max(100).optional().nullable(),
  note: z.string().trim().max(300).optional().nullable(),
});

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN_DINAS") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = stockInSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Input alokasi stok tidak valid." },
        { status: 400 }
      );
    }

    const { kioskId, fertilizerId, qty, referenceId, note } = parsed.data;

    const result = await prisma.$transaction(async (tx) => {
      const [kiosk, fertilizer] = await Promise.all([
        tx.kiosk.findUnique({ where: { id: kioskId }, select: { id: true, name: true } }),
        tx.fertilizer.findUnique({ where: { id: fertilizerId }, select: { id: true, name: true } }),
      ]);

      if (!kiosk) throw new Error("Kios tujuan tidak ditemukan.");
      if (!fertilizer) throw new Error("Jenis pupuk tidak ditemukan.");

      const stock = await tx.kioskStock.upsert({
        where: {
          kioskId_fertilizerId: { kioskId, fertilizerId },
        },
        update: {
          currentQty: { increment: qty },
        },
        create: {
          kioskId,
          fertilizerId,
          currentQty: qty,
        },
      });

      const mutation = await tx.stockMutation.create({
        data: {
          kioskId,
          fertilizerId,
          type: MutationType.IN,
          qty,
          referenceId: referenceId?.trim() || null,
          note:
            note?.trim() ||
            `Alokasi stok masuk ${fertilizer.name} ke ${kiosk.name}`,
          createdBy: session.user.name ?? session.user.email ?? "Admin Dinas",
        },
      });

      return { stock, mutation };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Gagal mencatat alokasi stok.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
