"use server";

import { requireAdmin } from "@/app/data/admin/require-admin";
import { prisma } from "@/lib/prisma/db";
import { ApiResponse } from "@/lib/types";
import { courseSchema, CourseSchemaType } from "@/lib/zod/zodSchema";

export const editCourse = async (
  data: CourseSchemaType, courseId: string
): Promise<ApiResponse> => {
  const user = await requireAdmin();
  try {
    const result = courseSchema.safeParse(data);

    if (!result.success) {
        return {
            status: "error",
            message: "Invalid Data",
            success: false,
        }
    }

    await prisma.course.update({
        where: {
            id: courseId,
            userId: user.user.id,
        },
        data: {
            ...result.data
        }
    })
    return {
        status: "success",
        message: "Course update successfully",
        success: true,
    };
  } catch (error) {
    return {
        status: "error",
        message: "Internal Server Error",
        success: false
    };
  }
};

