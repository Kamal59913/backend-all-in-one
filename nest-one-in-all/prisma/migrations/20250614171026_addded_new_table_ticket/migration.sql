/*
  Warnings:

  - You are about to drop the column `school_id` on the `feed_media` table. All the data in the column will be lost.
  - You are about to drop the column `school_id` on the `query` table. All the data in the column will be lost.
  - You are about to drop the column `school_id` on the `user` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "feed_media" DROP COLUMN "school_id";

-- AlterTable
ALTER TABLE "query" DROP COLUMN "school_id";

-- AlterTable
ALTER TABLE "user" DROP COLUMN "school_id";
