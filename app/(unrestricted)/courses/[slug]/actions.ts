"use server";

import { redirect } from "next/navigation";
import { ApiResponse } from "@/lib/types";
import { requireUser } from "@/app/data/user/require-user";
import { prisma } from "@/lib/prisma/db";
import { stripe } from "@/lib/stripe/stripe";
import Stripe from "stripe";
import { env } from "@/lib/env";
import arcjet, { fixedWindow } from "@/lib/arcjet/arcjet";
import { request } from "@arcjet/next";

const aj = arcjet.withRule(
  fixedWindow({
    mode: "LIVE",
    window: "1m",
    max: 5
  })
)

export async function enrollInCourseAction(
  courseId: string
): Promise<ApiResponse | never> {
  const user = await requireUser();
  let checkOutSessionUrl: string;

  try {

    const req = await request();
    const decision = await aj.protect(req, {
      fingerprint: user.id,
    })

    if(decision.isDenied()){
      return {
        success: false,
        message: "You have been blocked due to too many requests, Please try again later.",
        status: "error"
      }
    }

    //! find specific course being trigger the enroll now button
    const course = await prisma.course.findUnique({
      where: {
        id: courseId
      },
      select: {
        id: true,
        title: true,
        price: true,
        slug: true
      }
    });

    if (!course) {
      return {
        success: false,
        message: "Course not found",
        status: "error"
      };
    }

    let stripeCustomerId: string;

    //! check the current user have stripe customer id
    const userWithStripeCustomerId = await prisma.user.findUnique({
      where: {
        id: user.id
      },
      select: {
        stripeCustomerId: true
      }
    });

    if (userWithStripeCustomerId?.stripeCustomerId) {
      stripeCustomerId = userWithStripeCustomerId.stripeCustomerId;
    } else {
      //! create stripe customer user details
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: {
          userId: user.id
        }
      });

      stripeCustomerId = customer.id;

      //! update to the user table
      await prisma.user.update({
        where: {
          id: user.id
        },
        data: {
          stripeCustomerId: stripeCustomerId
        }
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      //! check current user have enroll on this courses
      const existingEnrollment = await tx.enrollment.findUnique({
        where: {
          userId_courseId: {
            userId: user.id,
            courseId: courseId
          }
        },
        select: {
          id: true,
          status: true
        }
      });

      if (existingEnrollment?.status === "Active") {
        return {
          status: "success",
          message: "You are already enroll this course",
          success: false
        };
      }

      let enrollment;

      if (existingEnrollment) {
        enrollment = await tx.enrollment.update({
          where: {
            id: existingEnrollment.id
          },
          data: {
            amount: course.price,
            status: "Pending",
            updatedAt: new Date()
          }
        });
      } else {
        //!  create course enrollment
        enrollment = await tx.enrollment.create({
          data: {
            userId: user.id,
            courseId: course.id,
            amount: course.price,
            status: "Pending"
          }
        });
      }

      //! create checkout session
      const checkoutSession = stripe.checkout.sessions.create({
        customer: stripeCustomerId,
        line_items: [
          {
            price: "price_1TIohyQAB0G0H0hsNWKIajup",
            quantity: 1
          }
        ],
        mode: "payment",
        success_url: `${env.BETTER_AUTH_URL}/payment/success`,
        cancel_url: `${env.BETTER_AUTH_URL}/payment/cancel`,
        metadata: {
          userId: user.id,
          courseId: course.id,
          enrollmentId: enrollment.id
        }
      });

      return {
        enrollment,
        checkoutUrl: (await checkoutSession).url
      };
    });

    checkOutSessionUrl = result.checkoutUrl as string;
  } catch (error) {
    if (error instanceof Stripe.errors.StripeError) {
      return {
        success: false,
        message: `Payment processing error: ${error.message}`,
        status: "error"
      };
    }

    return {
      success: false,
      message: "Failed to enroll in course",
      status: "error"
    };
  }

  redirect(checkOutSessionUrl);
}
