import { NextRequest, NextResponse } from "next/server";
import { ReportCategory, ReportStatus } from "@prisma/client";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const updateReportSchema = z.object({
  id: z.string().min(1),
  status: z.nativeEnum(ReportStatus),
  adminNote: z.string().trim().max(1000).optional().nullable(),
});

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN_DINAS") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const statusParam = request.nextUrl.searchParams.get("status");
  const categoryParam = request.nextUrl.searchParams.get("category");

  const where: {
    status?: ReportStatus;
    category?: ReportCategory;
  } = {};

  if (statusParam && Object.values(ReportStatus).includes(statusParam as ReportStatus)) {
    where.status = statusParam as ReportStatus;
  }
  if (
    categoryParam &&
    Object.values(ReportCategory).includes(categoryParam as ReportCategory)
  ) {
    where.category = categoryParam as ReportCategory;
  }

  const reports = await prisma.whistleblowReport.findMany({
    where,
    include: {
      kiosk: {
        select: { id: true, code: true, name: true, village: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ reports });
}

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN_DINAS") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = updateReportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data tindak lanjut laporan tidak valid." },
        { status: 400 }
      );
    }

    const updated = await prisma.whistleblowReport.update({
      where: { id: parsed.data.id },
      data: {
        status: parsed.data.status,
        adminNote: parsed.data.adminNote?.trim() || null,
      },
    });

    return NextResponse.json({ report: updated });
  } catch (err) {
    console.error("Error updating report:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui tindak lanjut laporan." },
      { status: 500 }
    );
  }
}
