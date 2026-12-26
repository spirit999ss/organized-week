-- CreateTable
CREATE TABLE "goals" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "start_date" DATE NOT NULL,
    "deadline" DATE NOT NULL,
    "priority" VARCHAR(10) NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'NOT_STARTED',
    "progress" INTEGER NOT NULL DEFAULT 0,
    "completed_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "goals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "goal_subtasks" (
    "id" UUID NOT NULL,
    "goal_id" UUID NOT NULL,
    "parent_subtask_id" UUID,
    "name" VARCHAR(255) NOT NULL,
    "completed_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "goal_subtasks_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ix_goals_user_id" ON "goals"("user_id");

-- CreateIndex
CREATE INDEX "ix_goals_deadline" ON "goals"("deadline");

-- CreateIndex
CREATE INDEX "ix_goals_priority" ON "goals"("priority");

-- CreateIndex
CREATE INDEX "ix_goals_status" ON "goals"("status");

-- CreateIndex
CREATE INDEX "ix_goal_subtasks_goal_id" ON "goal_subtasks"("goal_id");

-- CreateIndex
CREATE INDEX "ix_goal_subtasks_parent_subtask_id" ON "goal_subtasks"("parent_subtask_id");

-- AddForeignKey
ALTER TABLE "goals" ADD CONSTRAINT "goals_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "goal_subtasks" ADD CONSTRAINT "goal_subtasks_goal_id_fkey" FOREIGN KEY ("goal_id") REFERENCES "goals"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "goal_subtasks" ADD CONSTRAINT "goal_subtasks_parent_subtask_id_fkey" FOREIGN KEY ("parent_subtask_id") REFERENCES "goal_subtasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;
