import { prisma } from "@/lib/prisma/db";
import { requireAdmin } from "./require-admin";
import "server-only";

export async function adminGetRecentCourses () {
    await requireAdmin();

    const data = prisma.course.findMany({
        orderBy: {
            createdAt: "desc",
        },
        take: 2, // take the 2 most recent courses
        select: {
            id: true,
            title: true,
            smallDescription: true,
            duration: true,
            level: true,
            status: true,
            price: true,
            slug: true,
            fileKey: true,
        }
    })

    return data;
}