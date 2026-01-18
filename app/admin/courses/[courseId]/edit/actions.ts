"use server";

import { requireAdmin } from "@/app/data/admin/require-admin";
import arcjet, { detectBot, fixedWindow } from "@/lib/arcjet/arcjet";
import { prisma } from "@/lib/prisma/db";
import { ApiResponse } from "@/lib/types";
import { courseSchema, CourseSchemaType } from "@/lib/zod/zodSchema";
import { request } from "@arcjet/next";

const aj = arcjet.withRule(
  detectBot({
    mode: "LIVE",
    allow: [],
  })
).withRule(
  fixedWindow({
    mode: "LIVE",
    window: "1m",
    max: 5
  })
)

export const editCourse = async (
  data: CourseSchemaType, courseId: string
): Promise<ApiResponse> => {
  const user = await requireAdmin();
  //* Access request data that Arcjet needs when you call `protect()` similarly
  //* to `await headers()` and `await cookies()` in `next/headers`
  const req = await request();
  try {
    const decision = await aj.protect(req, {
        fingerprint: user.user.id as string
    });

    if (decision.isDenied()) {
      if (decision.reason.isRateLimit()) {
        return {
          status: "error",
          message: "You have been blocked due to rate limitting",
          success: false
        };
      } else {
        return {
          status: "error",
          message: "You are a bot! if this is a mistake contact our support",
          success: false
        };
      }
    }
    const result = courseSchema.safeParse(data);

    if (!result.success) {
      return {
        status: "error",
        message: "Invalid Data",
        success: false
      };
    }

    await prisma.course.update({
      where: {
        id: courseId,
        userId: user.user.id
      },
      data: {
        ...result.data
      }
    });
    return {
      status: "success",
      message: "Course update successfully",
      success: true
    };
  } catch (error) {
    return {
      status: "error",
      message: "Internal Server Error",
      success: false
    };
  }
};

