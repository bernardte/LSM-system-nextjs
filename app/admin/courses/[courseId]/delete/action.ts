"use server";

import { requireAdmin } from "@/app/data/admin/require-admin";
import { prisma } from "@/lib/prisma/db";
import { ApiResponse } from "@/lib/types";
import arcjet, { fixedWindow } from "@/lib/arcjet/arcjet";
import { revalidatePath } from "next/cache";
import { request } from "@arcjet/next";

const aj = arcjet.withRule(
  fixedWindow({
    mode: "LIVE",
    window: "1m",
    max: 5
  })
)

export const deleteCourse = async (courseId: string): Promise<ApiResponse> => {
    const session =await requireAdmin();
    const req = await request();
    try{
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
               message:
                 "You are a bot! if this is a mistake contact our support",
               success: false
             };
           }
         }


        await prisma.course.delete({
            where: {
                id: courseId,
            },
        });

        

        revalidatePath("/admin/courses", "page");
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