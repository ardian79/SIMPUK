import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN_DINAS") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const [
    totalFarmers,
    redemptionAgg,
    openAnomaliesCount,
    newReportsCount,
    fertilizers,
    kiosks,
    redemptionsByFert,
    redemptionsByKiosk,
    recentAnomalies,
    recentReports,
  ] = await Promise.all([
    prisma.farmer.count(),
    prisma.redemption.aggregate({ _sum: { qty: true } }),
    prisma.anomalyAlert.count({ where: { status: "OPEN" } }),
    prisma.whistleblowReport.count({ where: { status: "DITERIMA" } }),
    prisma.fertilizer.findMany({
      include: { stocks: { select: { currentQty: true } } },
      orderBy: { code: "asc" },
    }),
    prisma.kiosk.findMany({
      include: { stocks: { select: { currentQty: true } } },
      orderBy: { name: "asc" },
    }),
    prisma.redemption.groupBy({
      by: ["fertilizerId"],
      _sum: { qty: true },
    }),
    prisma.redemption.groupBy({
      by: ["kioskId"],
      _sum: { qty: true },
    }),
    prisma.anomalyAlert.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        kiosk: { select: { name: true, village: true } },
        redemption: {
          select: {
            receiptCode: true,
            qty: true,
            createdAt: true,
            farmer: { select: { fullName: true } },
            fertilizer: { select: { code: true, name: true } },
          },
        },
      },
    }),
    prisma.whistleblowReport.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        kiosk: { select: { name: true } },
      },
    }),
  ]);

  const fertDistributedMap = new Map(
    redemptionsByFert.map((r) => [r.fertilizerId, r._sum.qty ?? 0])
  );
  const kioskDistributedMap = new Map(
    redemptionsByKiosk.map((r) => [r.kioskId, r._sum.qty ?? 0])
  );

  const distributionByFertilizer = fertilizers.map((f) => ({
    code: f.code,
    name: f.name,
    stokTersedia: f.stocks.reduce((sum, s) => sum + s.currentQty, 0),
    tersalurkan: fertDistributedMap.get(f.id) ?? 0,
  }));

  const distributionByKiosk = kiosks.map((k) => ({
    code: k.code,
    name: k.name,
    stokTersedia: k.stocks.reduce((sum, s) => sum + s.currentQty, 0),
    tersalurkan: kioskDistributedMap.get(k.id) ?? 0,
  }));

  return NextResponse.json({
    kpi: {
      totalFarmers,
      totalDistributedSacks: redemptionAgg._sum.qty ?? 0,
      openAnomaliesCount,
      newReportsCount,
    },
    distributionByFertilizer,
    distributionByKiosk,
    recentAnomalies,
    recentReports,
  });
}
