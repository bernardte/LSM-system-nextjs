import { prisma } from "@/lib/prisma/db";
import { requireAdmin } from "./require-admin";
import "server-only";

export async function adminGetDashboardStats() {
    await requireAdmin();

    const [totalSignUps, totalCustomers, totalCourses, totalLessons] = await Promise.all([
        // total sign up
        prisma.user.count(),

        // total customers
        prisma.user.count({
            where: {
                enrollment: {
                    some: {}
                }
            }
        }),

        // total courses
        prisma.course.count(),

        // total lessons
        prisma.lesson.count()
    ])

    return {
        totalCourses,
        totalLessons,
        totalCustomers,
        totalSignUps
    }
}

