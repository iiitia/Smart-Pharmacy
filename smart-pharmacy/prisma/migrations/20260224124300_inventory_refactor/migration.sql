/*
  Warnings:

  - You are about to drop the column `pharmacyId` on the `Inventory` table. All the data in the column will be lost.
  - You are about to drop the `Pharmacy` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `userId` to the `Inventory` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Inventory" DROP CONSTRAINT "Inventory_pharmacyId_fkey";

-- AlterTable
ALTER TABLE "Inventory" DROP COLUMN "pharmacyId",
ADD COLUMN     "userId" INTEGER NOT NULL;

-- DropTable
DROP TABLE "Pharmacy";

-- AddForeignKey
ALTER TABLE "Inventory" ADD CONSTRAINT "Inventory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
