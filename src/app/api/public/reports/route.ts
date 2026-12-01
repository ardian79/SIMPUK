import { NextRequest, NextResponse } from "next/server";
import { ReportCategory } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { generateTicketCode } from "@/lib/format";
import { saveUploadedPhoto, UploadValidationError } from "@/lib/upload";

const reportSchema = z.object({
  kioskId: z.string().optional().nullable(),
  locationDetail: z
    .string()
    .trim()
    .min(5, "Detail lokasi minimal 5 karakter.")
    .max(200, "Detail lokasi maksimal 200 karakter."),
  category: z.nativeEnum(ReportCategory, {
    message: "Kategori pelanggaran tidak valid.",
  }),
  description: z
    .string()
    .trim()
    .min(20, "Kronologi laporan minimal 20 karakter.")
    .max(1000, "Kronologi laporan maksimal 1000 karakter."),
});

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const rawKioskId = formData.get("kioskId");
    const kioskId =
      typeof rawKioskId === "string" && rawKioskId.trim() !== ""
        ? rawKioskId.trim()
        : null;

    const parsed = reportSchema.safeParse({
      kioskId,
      locationDetail: String(formData.get("locationDetail") ?? ""),
      category: String(formData.get("category") ?? ""),
      description: String(formData.get("description") ?? ""),
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Data laporan tidak valid.",
        },
        { status: 400 }
      );
    }

    if (kioskId) {
      const kioskExists = await prisma.kiosk.findUnique({
        where: { id: kioskId },
        select: { id: true },
      });
      if (!kioskExists) {
        return NextResponse.json(
          { error: "Kios yang dipilih tidak ditemukan." },
          { status: 400 }
        );
      }
    }

    const photoFile = formData.get("evidencePhoto") as File | null;
    const evidencePhotoUrl = await saveUploadedPhoto(photoFile, "reports");

    // Generate kode tiket unik
    let ticketCode = generateTicketCode();
    for (let attempt = 0; attempt < 5; attempt++) {
      const existing = await prisma.whistleblowReport.findUnique({
        where: { ticketCode },
        select: { id: true },
      });
      if (!existing) break;
      ticketCode = generateTicketCode();
    }

    const report = await prisma.whistleblowReport.create({
      data: {
        ticketCode,
        kioskId,
        locationDetail: parsed.data.locationDetail,
        category: parsed.data.category,
        description: parsed.data.description,
        evidencePhotoUrl,
      },
      select: {
        ticketCode: true,
        status: true,
        createdAt: true,
      },
    });

    return NextResponse.json(report, { status: 201 });
  } catch (err) {
    if (err instanceof UploadValidationError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error("Error submitting report:", err);
    return NextResponse.json(
      { error: "Gagal mengirim laporan. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
