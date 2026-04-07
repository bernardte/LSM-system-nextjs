import { auth } from "@/lib/better-auth/auth";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma/db";
import "server-only";

export const checkIfCourseBought = async (courseId: string): Promise<boolean> => {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if(!session?.user){
        return false;
    }

    const enrollment = await prisma.enrollment.findUnique({
        where: {
            userId_courseId: {
                userId: session?.user.id as string,
                courseId: courseId
            }
        },
        select: {
            status: true
        }
    })

    // if enrollment status is active then return true else return false
    return enrollment?.status === "Active";
}
