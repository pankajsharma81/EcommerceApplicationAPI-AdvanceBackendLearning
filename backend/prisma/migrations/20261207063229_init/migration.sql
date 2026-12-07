/*
  Warnings:

  - Added the required column `deliveryAddressLine` to the `Order` table without a default value. This is not possible if the table is not empty.
  - Added the required column `deliveryAddressType` to the `Order` table without a default value. This is not possible if the table is not empty.
  - Added the required column `deliveryCity` to the `Order` table without a default value. This is not possible if the table is not empty.
  - Added the required column `deliveryCountry` to the `Order` table without a default value. This is not possible if the table is not empty.
  - Added the required column `deliveryPostalCode` to the `Order` table without a default value. This is not possible if the table is not empty.
  - Added the required column `deliveryState` to the `Order` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "addressId" TEXT,
ADD COLUMN     "deliveryAddressLine" TEXT NOT NULL,
ADD COLUMN     "deliveryAddressLine2" TEXT,
ADD COLUMN     "deliveryAddressType" TEXT NOT NULL,
ADD COLUMN     "deliveryCity" TEXT NOT NULL,
ADD COLUMN     "deliveryCountry" TEXT NOT NULL,
ADD COLUMN     "deliveryPostalCode" TEXT NOT NULL,
ADD COLUMN     "deliveryState" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_addressId_fkey" FOREIGN KEY ("addressId") REFERENCES "Address"("id") ON DELETE SET NULL ON UPDATE CASCADE;
