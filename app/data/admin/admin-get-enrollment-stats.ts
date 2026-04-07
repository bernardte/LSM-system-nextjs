import { requireAdmin } from "./require-admin";
import { prisma } from "@/lib/prisma/db";
import "server-only";

export async function adminGetEnrollmentStats() {
    await requireAdmin();

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // return the 
    const enrollment = await prisma.enrollment.findMany({
        where: {
            createdAt: {
                gte: thirtyDaysAgo,
            }
        },
        select: {
            createdAt: true,
        },
        orderBy: {
            createdAt: "asc",
        }
    });

    const last30Days: { date: string; enrollment: number }[] = [];

    // initialize last30Days with 0 enrollments for each days
    // filter enrollment date from olders to newest
    for(let i = 29; i >= 0; i--){
        const date = new Date();
        date.setDate(date.getDate() - i);

        last30Days.push({
            date: date.toISOString().split("T")[0], // yyyy-mm-dd
            enrollment: 0,
        })
    }

    enrollment.forEach((enrollment) => {
      const enrollmentDate = enrollment.createdAt.toISOString().split("T")[0];
      const dayIndex = last30Days.findIndex(
        (day) => day.date === enrollmentDate
      );

      // 每天有多少个 enrollment”，只有“每一笔 enrollment”,
      /**
       * [
            { createdAt: "2026-04-01" },
            { createdAt: "2026-04-01" },
            { createdAt: "2026-04-03" }
        ]
            1号 → 2个报名
            4月3号 → 1个报名
       */
      if (dayIndex !== -1) {
        last30Days[dayIndex].enrollment++;
      }
    });

    console.log(last30Days);

    return last30Days;
}
