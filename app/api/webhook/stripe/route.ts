import { env } from "@/lib/env";
import { stripe } from "@/lib/stripe/stripe";
import { headers } from "next/headers";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma/db";

export async function POST(req: Request){
    const body = await req.text();

    const headerList = await headers();

    const signature = headerList.get("Stripe-Signature") as string;

    let event: Stripe.Event;

    try{
        event = stripe.webhooks.constructEvent(
            body, 
            signature, 
            env.STRIPE_WEBHOOK_SECRET
        );


    }catch(error){
        return new Response("Webhook Error: ", { status: 400 });
    }

    const session = event.data.object as Stripe.Checkout.Session;

    //! checkout session completed with successful payment
    if(event.type === "checkout.session.completed"){
        const courseId = session.metadata?.courseId as string;
        const customerId = session.customer as string;

        if(!courseId){
            throw new Error("Course ID is missing in session metadata");
        }

        const user = await prisma.user.findUnique({
            where: {
                stripeCustomerId: customerId,
            }
        });

        if(!user){
            throw new Error("User not found for the given Stripe customer ID...");
        }

        await prisma.enrollment.update({
            where: {
                id: session.metadata?.enrollmentId as string,
            },
            data: {
                userId: user.id,
                courseId: courseId,
                amount: session.amount_total as number,
                status: "Active"
            }
        });
    }

    return new Response(null, { status: 200 });
}