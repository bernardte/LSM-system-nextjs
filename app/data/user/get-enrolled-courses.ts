import "server-only";
import { requireUser } from "./require-user";
import { prisma } from "@/lib/prisma/db";

export async function getEnrolledCourses() {
  const user = await requireUser();

  const data = await prisma.enrollment.findMany({
    where: {
      userId: user.id,
      status: "Active"
    },
    select: {
      Course: {
        select: {
          id: true,
          smallDescription: true,
          title: true,
          fileKey: true,
          level: true,
          slug: true,
          duration: true,
          category: true,
          chapter: {
            select: {
              id: true,
              title: true,
              position: true,
              lessons: {
                select: {
                  id: true,
                  title: true,
                  description: true,
                  position: true,
                  lessonProgress: {
                    select: {
                      id: true,
                      complete: true,
                      lessonId: true
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  });

  return data;
}

export type enrolledCourseType = Awaited<
  ReturnType<typeof getEnrolledCourses>
>[0];
