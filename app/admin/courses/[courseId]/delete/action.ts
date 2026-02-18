"use server";

import { requireAdmin } from "@/app/data/admin/require-admin";
import { prisma } from "@/lib/prisma/db";
import { ApiResponse } from "@/lib/types";
import { revalidatePath } from "next/cache";

export const deleteCourse = async (courseId: string): Promise<ApiResponse> => {
    await requireAdmin();

    try{

        await prisma.course.delete({
            where: {
                id: courseId,
            },
        });

        

        revalidatePath("/admin/courses");
        return {
            status: "success",
            success: true,
            message: "Course deleted successfully!"
        }
        
    }catch(error){
        return {
            status: "error",
            success: false,
            message: "Failed to delete course!"
        }
    }
}