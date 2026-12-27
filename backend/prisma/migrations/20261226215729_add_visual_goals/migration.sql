/*
  Warnings:

  - A unique constraint covering the columns `[visual_goal_id]` on the table `images` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "images" ADD COLUMN     "visual_goal_id" UUID;

-- CreateTable
CREATE TABLE "visual_goals" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "goal_id" UUID NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "target_date" DATE,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "visual_goals_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ix_visual_goals_user_id" ON "visual_goals"("user_id");

-- CreateIndex
CREATE INDEX "ix_visual_goals_goal_id" ON "visual_goals"("goal_id");

-- CreateIndex
CREATE UNIQUE INDEX "images_visual_goal_id_key" ON "images"("visual_goal_id");

-- AddForeignKey
ALTER TABLE "images" ADD CONSTRAINT "images_visual_goal_id_fkey" FOREIGN KEY ("visual_goal_id") REFERENCES "visual_goals"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "visual_goals" ADD CONSTRAINT "visual_goals_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "visual_goals" ADD CONSTRAINT "visual_goals_goal_id_fkey" FOREIGN KEY ("goal_id") REFERENCES "goals"("id") ON DELETE CASCADE ON UPDATE CASCADE;
