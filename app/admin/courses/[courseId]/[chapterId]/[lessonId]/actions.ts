"use server";

import { requireAdmin } from "@/app/data/admin/require-admin";
import { prisma } from "@/lib/prisma/db";
import { ApiResponse } from "@/lib/types";
import { lessonSchema, LessonSchemaType } from "@/lib/zod/zodSchema";

export const updateLesson = async (values: LessonSchemaType, lessonId: string): Promise<ApiResponse> => {
    await requireAdmin();

    try {
        const result = lessonSchema.safeParse(values);

        if(!result.success){
            return {
                status: "error",
                success: false,
                message: "Invalid data",
            }
        }

        await prisma.lesson.update({
            where: {
                id: lessonId
            },
            data: {
                title: result.data.name,
                description: result.data.description,
                thumbnailKey: result.data.thumbnailKey,
                videoKey: result.data.videoKey,
            }
        })

        return {
            status: "success",
            success: true,
            message: "Course updated successfully",
        }
    } catch (error) {
        return {
            status: "error",
            success: false,
            message: "Failed to update course",
        }
    }
}