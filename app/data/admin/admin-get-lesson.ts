import "server-only";
import { prisma } from "@/lib/prisma/db";
import { requireAdmin } from "./require-admin"
import { notFound } from "next/navigation";

export const adminGetLesson = async(lessonId: string) => {
    await requireAdmin();

    const data = prisma.lesson.findUnique({
        where: {
            id: lessonId,
        },
        select: {
            title: true,
            videoKey: true,
            thumbnailKey: true,
            description: true,
            id: true,
            position: true,
        }
    })

    if(!data){
        return notFound();
    }

    return data;
}

export type AdminLessonType = Awaited<ReturnType<typeof adminGetLesson>>;