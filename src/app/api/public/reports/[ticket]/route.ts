import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ ticket: string }> }
) {
  const { ticket } = await context.params;
  const normalizedTicket = decodeURIComponent(ticket ?? "").trim().toUpperCase();

  if (!normalizedTicket) {
    return NextResponse.json(
      { error: "Kode tiket wajib diisi." },
      { status: 400 }
    );
  }

  const report = await prisma.whistleblowReport.findUnique({
    where: { ticketCode: normalizedTicket },
    select: {
      ticketCode: true,
      status: true,
      category: true,
      locationDetail: true,
      description: true,
      adminNote: true,
      createdAt: true,
      updatedAt: true,
      kiosk: {
        select: {
          name: true,
          village: true,
          district: true,
        },
      },
    },
  });

  if (!report) {
    return NextResponse.json(
      {
        error:
          "Kode tiket tidak ditemukan. Pastikan kode yang Anda masukkan sudah benar.",
      },
      { status: 404 }
    );
  }

  return NextResponse.json({ report });
}
