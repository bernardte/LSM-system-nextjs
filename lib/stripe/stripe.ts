import Stripe from "stripe";
import { env } from "../env";
import "server-only";

export const stripe = new Stripe(env.STRIPE_SECRET_KEY, {
    apiVersion: "2026-02-25.clover",
    typescript: true,
})