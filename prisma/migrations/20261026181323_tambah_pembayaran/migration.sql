-- CreateEnum
CREATE TYPE "StatusBayar" AS ENUM ('PENDING', 'PAID', 'FAILED', 'EXPIRED');

-- CreateTable
CREATE TABLE "pembayaran" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "paket" "Paket" NOT NULL,
    "jumlah" INTEGER NOT NULL,
    "status" "StatusBayar" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pembayaran_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "pembayaran_orderId_key" ON "pembayaran"("orderId");

-- CreateIndex
CREATE INDEX `"pembayaran_userId_idx" ON "pembayaran"("userId");

-- AddForeignKey
ALTER TABLE "pembayaran" ADD CONSTRAINT "pembayaran_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
