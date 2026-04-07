import { prisma } from "@/lib/prisma/db";
import { notFound } from "next/navigation";
import "server-only";

export async function getIndividualCourse(slug: string) {
  const course = await prisma.course.findUnique({
    where: {
      slug: slug
    },
    select: {
      title: true,
      smallDescription: true,
      duration: true,
      level: true,
      category: true,
      fileKey: true,
      price: true,
      id: true,
      description: true,
      chapter: {
        select: {
          id: true,
          title: true,
          lessons: {
            select: {
              id: true,
              title: true
            },
            orderBy: {
              position: "asc"
            }
          }
        },
        orderBy: {
          position: "asc"
        }
      }
    }
  });

  if(!course){
    return notFound();
  }

  return course;
}

export type GetIndividualCourseType = Awaited<ReturnType<typeof getIndividualCourse>>;