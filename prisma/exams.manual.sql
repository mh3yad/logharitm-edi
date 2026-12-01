-- OPTIONAL fallback. Use ONLY if your normal Prisma 8 command can't create the
-- three tables from schema.prisma. Same structure the schema describes.
-- (You still must run `prisma contract emit` so schema.json / schema.d.ts know about them.)

CREATE TABLE "Exam" (
  "id"        uuid PRIMARY KEY,
  "lessonId"  uuid NOT NULL REFERENCES "Lesson"("id") ON DELETE CASCADE,
  "title"     text NOT NULL,
  "content"   jsonb NOT NULL,
  "createdAt" timestamp(3) NOT NULL DEFAULT now()
);

CREATE TABLE "ExamAssignment" (
  "examId"     uuid NOT NULL REFERENCES "Exam"("id") ON DELETE CASCADE,
  "studentId"  uuid NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "active"     boolean NOT NULL DEFAULT true,
  "assignedAt" timestamptz(3) NOT NULL DEFAULT now(),
  PRIMARY KEY ("examId", "studentId")
);

CREATE TABLE "ExamAttempt" (
  "id"                uuid PRIMARY KEY,
  "examId"            uuid NOT NULL REFERENCES "Exam"("id") ON DELETE CASCADE,
  "studentId"         uuid NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "status"            text NOT NULL DEFAULT 'IN_PROGRESS',
  "currentIndex"      integer NOT NULL DEFAULT 0,
  "questionStartedAt" timestamptz(3),
  "score"             integer NOT NULL DEFAULT 0,
  "streak"            integer NOT NULL DEFAULT 0,
  "correctCount"      integer NOT NULL DEFAULT 0,
  "answers"           jsonb NOT NULL,
  "startedAt"         timestamptz(3) NOT NULL DEFAULT now(),
  "submittedAt"       timestamptz(3),
  UNIQUE ("studentId", "examId")
);
