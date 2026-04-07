import { prisma } from "@/lib/prisma/db";
import "server-only";

export async function getAllCourses(){
    const data = await prisma.course.findMany({
        where: {
            status: "Published",
        },
        orderBy: {
            createdAt: "desc",
        },
        select: {
            title: true,
            smallDescription: true,
            duration: true,
            level: true,
            category: true,
            slug: true,
            fileKey: true,
            id: true,
            price: true,
        }
    })

    return data;
}


export type PublicCourseType = Awaited<ReturnType<typeof getAllCourses>>[0];