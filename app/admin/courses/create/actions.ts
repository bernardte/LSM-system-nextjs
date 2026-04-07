"use server";
import { requireAdmin } from "@/app/data/admin/require-admin";
import arcjet, { fixedWindow } from "@/lib/arcjet/arcjet";
import { request } from "@arcjet/next";
import { prisma } from "@/lib/prisma/db";
import { ApiResponse } from "@/lib/types";
import { courseSchema, CourseSchemaType } from "@/lib/zod/zodSchema";
import { stripe } from "@/lib/stripe/stripe";

const aj = arcjet.withRule(
  fixedWindow({
    mode: "LIVE",
    window: "1m",
    max: 5
  })
);

export const createCourse = async (
  data: CourseSchemaType
): Promise<ApiResponse> => {
  const session = await requireAdmin();
  //* Access request data that Arcjet needs when you call `protect()` similarly
  //* to `await headers()` and `await cookies()` in `next/headers`
  const req = await request();
  try {
    const decision = await aj.protect(req, {
      fingerprint: session.user.id as string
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

    const validation = courseSchema.safeParse(data);

    if (!validation.success) {
      return {
        status: "error",
        message: "Invalid Form Data",
        success: false
      };
    }

    console.log("validated data: ", validation.data);

    const stripeProduct = await stripe.products.create({
      name: validation.data.title,
      description: validation.data.description,
      default_price_data: {
        currency: "myr",
        unit_amount: validation.data.price * 100
      }
    });

    await prisma.course.create({
      data: {
        ...validation.data,
        stripePriceId: stripeProduct.default_price as string,
        User: {
          connect: {
            id: session.user.id as string
          }
        }
      }
    });

    return {
      status: "success",
      message: "Course created successfully",
      success: true
    };
  } catch (error) {
    console.error(error);
    return {
      status: "error",
      message: "Failed to created course",
      success: false
    };
  }
};
       
