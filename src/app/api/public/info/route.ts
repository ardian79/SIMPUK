import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const [fertilizers, kiosks] = await Promise.all([
    prisma.fertilizer.findMany({
      orderBy: { code: "asc" },
      select: {
        id: true,
        code: true,
        name: true,
        hetPrice: true,
        unit: true,
        updatedAt: true,
      },
    }),
    prisma.kiosk.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: {
        id: true,
        code: true,
        name: true,
        village: true,
        district: true,
        address: true,
        stocks: {
          select: {
            id: true,
            fertilizerId: true,
            currentQty: true,
            updatedAt: true,
            fertilizer: {
              select: {
                id: true,
                code: true,
                name: true,
                unit: true,
              },
            },
          },
          orderBy: { fertilizer: { code: "asc" } },
        },
      },
    }),
  ]);

  return NextResponse.json({ fertilizers, kiosks });
}
