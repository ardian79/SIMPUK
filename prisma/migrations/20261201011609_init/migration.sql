-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('ADMIN_DINAS', 'KIOS');

-- CreateEnum
CREATE TYPE "MutationType" AS ENUM ('IN', 'OUT');

-- CreateEnum
CREATE TYPE "AnomalyRuleType" AS ENUM ('HIGH_FREQUENCY', 'ODD_HOURS', 'MAX_QUOTA_BURST');

-- CreateEnum
CREATE TYPE "AnomalySeverity" AS ENUM ('YELLOW', 'RED');

-- CreateEnum
CREATE TYPE "AnomalyStatus" AS ENUM ('OPEN', 'INVESTIGATING', 'RESOLVED', 'FALSE_POSITIVE');

-- CreateEnum
CREATE TYPE "ReportCategory" AS ENUM ('OVER_HET', 'HOARDING', 'FAKE_DATA', 'OTHER');

-- CreateEnum
CREATE TYPE "ReportStatus" AS ENUM ('DITERIMA', 'VERIFIKASI_LAPANGAN', 'SELESAI', 'DITOLAK');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "UserRole" NOT NULL,
    "kioskId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Kiosk" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "village" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Kiosk_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Fertilizer" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "hetPrice" INTEGER NOT NULL,
    "unit" TEXT NOT NULL DEFAULT 'Sak (50kg)',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Fertilizer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Farmer" (
    "id" TEXT NOT NULL,
    "nik" TEXT NOT NULL,
    "qrToken" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "village" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "landAreaHa" DOUBLE PRECISION NOT NULL,
    "commodity" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Farmer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FarmerQuota" (
    "id" TEXT NOT NULL,
    "farmerId" TEXT NOT NULL,
    "fertilizerId" TEXT NOT NULL,
    "seasonYear" TEXT NOT NULL,
    "allocatedQty" INTEGER NOT NULL,
    "redeemedQty" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FarmerQuota_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KioskStock" (
    "id" TEXT NOT NULL,
    "kioskId" TEXT NOT NULL,
    "fertilizerId" TEXT NOT NULL,
    "currentQty" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "KioskStock_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StockMutation" (
    "id" TEXT NOT NULL,
    "kioskId" TEXT NOT NULL,
    "fertilizerId" TEXT NOT NULL,
    "type" "MutationType" NOT NULL,
    "qty" INTEGER NOT NULL,
    "referenceId" TEXT,
    "note" TEXT,
    "createdBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StockMutation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Redemption" (
    "id" TEXT NOT NULL,
    "receiptCode" TEXT NOT NULL,
    "kioskId" TEXT NOT NULL,
    "farmerId" TEXT NOT NULL,
    "fertilizerId" TEXT NOT NULL,
    "seasonYear" TEXT NOT NULL,
    "qty" INTEGER NOT NULL,
    "lockedHetPrice" INTEGER NOT NULL,
    "totalPrice" INTEGER NOT NULL,
    "proofPhotoUrl" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Redemption_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AnomalyAlert" (
    "id" TEXT NOT NULL,
    "kioskId" TEXT NOT NULL,
    "redemptionId" TEXT NOT NULL,
    "ruleType" "AnomalyRuleType" NOT NULL,
    "severity" "AnomalySeverity" NOT NULL,
    "message" TEXT NOT NULL,
    "status" "AnomalyStatus" NOT NULL DEFAULT 'OPEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AnomalyAlert_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WhistleblowReport" (
    "id" TEXT NOT NULL,
    "ticketCode" TEXT NOT NULL,
    "kioskId" TEXT,
    "locationDetail" TEXT NOT NULL,
    "category" "ReportCategory" NOT NULL,
    "description" TEXT NOT NULL,
    "evidencePhotoUrl" TEXT NOT NULL,
    "status" "ReportStatus" NOT NULL DEFAULT 'DITERIMA',
    "adminNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WhistleblowReport_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Kiosk_code_key" ON "Kiosk"("code");

-- CreateIndex
CREATE UNIQUE INDEX "Fertilizer_code_key" ON "Fertilizer"("code");

-- CreateIndex
CREATE UNIQUE INDEX "Farmer_nik_key" ON "Farmer"("nik");

-- CreateIndex
CREATE UNIQUE INDEX "Farmer_qrToken_key" ON "Farmer"("qrToken");

-- CreateIndex
CREATE UNIQUE INDEX "FarmerQuota_farmerId_fertilizerId_seasonYear_key" ON "FarmerQuota"("farmerId", "fertilizerId", "seasonYear");

-- CreateIndex
CREATE UNIQUE INDEX "KioskStock_kioskId_fertilizerId_key" ON "KioskStock"("kioskId", "fertilizerId");

-- CreateIndex
CREATE UNIQUE INDEX "Redemption_receiptCode_key" ON "Redemption"("receiptCode");

-- CreateIndex
CREATE UNIQUE INDEX "WhistleblowReport_ticketCode_key" ON "WhistleblowReport"("ticketCode");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_kioskId_fkey" FOREIGN KEY ("kioskId") REFERENCES "Kiosk"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FarmerQuota" ADD CONSTRAINT "FarmerQuota_farmerId_fkey" FOREIGN KEY ("farmerId") REFERENCES "Farmer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FarmerQuota" ADD CONSTRAINT "FarmerQuota_fertilizerId_fkey" FOREIGN KEY ("fertilizerId") REFERENCES "Fertilizer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KioskStock" ADD CONSTRAINT "KioskStock_kioskId_fkey" FOREIGN KEY ("kioskId") REFERENCES "Kiosk"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KioskStock" ADD CONSTRAINT "KioskStock_fertilizerId_fkey" FOREIGN KEY ("fertilizerId") REFERENCES "Fertilizer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StockMutation" ADD CONSTRAINT "StockMutation_kioskId_fkey" FOREIGN KEY ("kioskId") REFERENCES "Kiosk"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StockMutation" ADD CONSTRAINT "StockMutation_fertilizerId_fkey" FOREIGN KEY ("fertilizerId") REFERENCES "Fertilizer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Redemption" ADD CONSTRAINT "Redemption_kioskId_fkey" FOREIGN KEY ("kioskId") REFERENCES "Kiosk"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Redemption" ADD CONSTRAINT "Redemption_farmerId_fkey" FOREIGN KEY ("farmerId") REFERENCES "Farmer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Redemption" ADD CONSTRAINT "Redemption_fertilizerId_fkey" FOREIGN KEY ("fertilizerId") REFERENCES "Fertilizer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnomalyAlert" ADD CONSTRAINT "AnomalyAlert_kioskId_fkey" FOREIGN KEY ("kioskId") REFERENCES "Kiosk"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnomalyAlert" ADD CONSTRAINT "AnomalyAlert_redemptionId_fkey" FOREIGN KEY ("redemptionId") REFERENCES "Redemption"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WhistleblowReport" ADD CONSTRAINT "WhistleblowReport_kioskId_fkey" FOREIGN KEY ("kioskId") REFERENCES "Kiosk"("id") ON DELETE SET NULL ON UPDATE CASCADE;
