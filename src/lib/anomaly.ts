import {
  AnomalyRuleType,
  AnomalySeverity,
  type Redemption,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";

interface EvaluateContext {
  redemption: Redemption;
  kioskName: string;
  farmerName: string;
  fertilizerName: string;
  allocatedQty: number;
}

export async function evaluateAnomalies(ctx: EvaluateContext) {
  const { redemption, kioskName, farmerName, fertilizerName, allocatedQty } = ctx;
  const alertsToCreate: Array<{
    kioskId: string;
    redemptionId: string;
    ruleType: AnomalyRuleType;
    severity: AnomalySeverity;
    message: string;
  }> = [];

  const fiveMinutesAgo = new Date(redemption.createdAt.getTime() - 5 * 60 * 1000);
  const recentCount = await prisma.redemption.count({
    where: {
      kioskId: redemption.kioskId,
      createdAt: {
        gte: fiveMinutesAgo,
        lte: redemption.createdAt,
      },
    },
  });

  if (recentCount >= 5) {
    alertsToCreate.push({
      kioskId: redemption.kioskId,
      redemptionId: redemption.id,
      ruleType: AnomalyRuleType.HIGH_FREQUENCY,
      severity: AnomalySeverity.RED,
      message: `${kioskName} mencatat ${recentCount} transaksi dalam rentang 5 menit terakhir (indikasi input fiktif massal).`,
    });
  }

  const wibHourStr = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    hour12: false,
  }).format(redemption.createdAt);
  const wibTimeStr = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(redemption.createdAt);
  const wibHour = Number.parseInt(wibHourStr, 10);

  if (wibHour >= 21 || wibHour < 5) {
    alertsToCreate.push({
      kioskId: redemption.kioskId,
      redemptionId: redemption.id,
      ruleType: AnomalyRuleType.ODD_HOURS,
      severity: AnomalySeverity.YELLOW,
      message: `Transaksi penebusan dilakukan di luar jam operasional wajar (${wibTimeStr} WIB, rentang 21:00–05:00 WIB) di ${kioskName}.`,
    });
  }

  if (redemption.qty >= 250 && redemption.qty >= allocatedQty) {
    alertsToCreate.push({
      kioskId: redemption.kioskId,
      redemptionId: redemption.id,
      ruleType: AnomalyRuleType.MAX_QUOTA_BURST,
      severity: AnomalySeverity.YELLOW,
      message: `Petani ${farmerName} menebus 100% alokasi ${fertilizerName} (${redemption.qty} kg) sekaligus dalam satu transaksi di ${kioskName}.`,
    });
  }

  if (alertsToCreate.length > 0) {
    await prisma.anomalyAlert.createMany({
      data: alertsToCreate,
    });
  }

  return alertsToCreate;
}
