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
                            lessons: {
                                select: {
                                    id: true,
                                }
                            }
                        }
                    }
                }
            }
        }
    })

    return data
}

// export type enrolledCourseExcludedPriceType = Awaited<ReturnType<typeof getEnrolledCourses>>[0]
