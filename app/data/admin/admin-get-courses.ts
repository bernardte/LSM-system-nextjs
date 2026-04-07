import { prisma } from "@/lib/prisma/db";
import { requireAdmin } from "./require-admin";
import "server-only";

export async function adminGetCourses(){
    //! load for all data to show, if data have 1000 courses above, associate with pagination in future(associate with skeleton loading in UI)
    await new Promise((resolve) => setTimeout(resolve, 2000));
    await requireAdmin();

    const data = await prisma.course.findMany({
        orderBy: {
            createdAt: "desc",
        },
        select: {
            id: true,
            title: true,
            smallDescription: true,
            duration: true,
            level: true,
            status: true,
            price: true,
            fileKey: true,
            slug: true,
        }
    })

    return data;
}

export type AdminCourseType = Awaited<ReturnType<typeof adminGetCourses>>[0];