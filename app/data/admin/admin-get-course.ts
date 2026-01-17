import "server-only";
import { requireAdmin } from "./require-admin";
import { prisma } from "@/lib/prisma/db";
import { notFound } from "next/navigation";

export const adminGetCourse = async (courseId: string) => {
    await requireAdmin();

    const data = await prisma.course.findUnique({
      where: {
        id: courseId,
      },
      select: {
        id: true,
        title: true,
        description: true,
        fileKey: true,
        price: true,
        duration: true,
        level: true,
        slug: true,
        smallDescription: true,
        category: true,
        status: true,
      }
    });

    if(!data){
        return notFound();
    }

    return data;
}
export type AdminCourseSingularType = Awaited<ReturnType<typeof adminGetCourse>>;