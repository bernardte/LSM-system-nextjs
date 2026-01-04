"use server"

import { auth } from "@/lib/better-auth/auth";
import { prisma } from "@/lib/prisma/db";
import { ApiResponse } from "@/lib/types";
import { courseSchema, CourseSchemaType } from "@/lib/zod/zodSchema";
import { headers } from "next/headers";

export const createCourse = async(data: CourseSchemaType): Promise<ApiResponse> => {
    try {
        const session = await auth.api.getSession({
            headers: await headers()
        })

        const validation = courseSchema.safeParse(data);

        if(!validation.success){
            return {
                status: "error",
                message: "Invalid Form Data",
                success: false
            }
        }

        await prisma.course.create({
            data: {
                ...validation.data,
                userId: session?.user.id as string
            }
        });

        return {
            status: "success",
            message: "Course created successfully",
            success: true,
        }
    } catch (error) {
        console.error(error);
        return {
          status: "error",
          message: "Failed to created course",
          success: false
        };
    }
}