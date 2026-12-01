import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function getStartOfTodayWIB(): Date {
  const now = new Date();
  const wibDateStr = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  return new Date(`${wibDateStr}T00:00:00+07:00`);
}

export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "KIOS" || !session.user.kioskId) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const kioskId = session.user.kioskId;
  const startOfToday = getStartOfTodayWIB();

  const [kiosk, stocks, mutations, todayRedemptions] = await Promise.all([
    prisma.kiosk.findUnique({
      where: { id: kioskId },
      select: {
        id: true,
        code: true,
        name: true,
        village: true,
        district: true,
        address: true,
        isActive: true,
      },
    }),
    prisma.kioskStock.findMany({
      where: { kioskId },
      include: {
        fertilizer: {
          select: {
            id: true,
            code: true,
            name: true,
            hetPrice: true,
            unit: true,
          },
        },
      },
      orderBy: { fertilizer: { code: "asc" } },
    }),
    prisma.stockMutation.findMany({
      where: { kioskId },
      include: {
        fertilizer: {
          select: { code: true, name: true, unit: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.redemption.findMany({
      where: {
        kioskId,
        createdAt: { gte: startOfToday },
      },
      select: {
        qty: true,
        totalPrice: true,
      },
    }),
  ]);

  if (!kiosk) {
    return NextResponse.json({ error: "Data kios tidak ditemukan." }, { status: 404 });
  }

  const todaySummary = {
    txCount: todayRedemptions.length,
    totalSacks: todayRedemptions.reduce((sum, r) => sum + r.qty, 0),
    totalRevenue: todayRedemptions.reduce((sum, r) => sum + r.totalPrice, 0),
  };

  return NextResponse.json({
    kiosk,
    stocks,
    mutations,
    todaySummary,
  });
}
