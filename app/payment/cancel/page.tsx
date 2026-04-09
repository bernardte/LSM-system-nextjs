import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { XCircle, ArrowLeft, HelpCircle, CreditCard } from "lucide-react";
import Link from "next/link";

const PaymentCancelled = () => {
  return (
    <div className="flex min-h-screen w-full flex-1 items-center justify-center bg-gradient-to-br from-gray-50 via-white to-gray-100 p-4 transition-colors duration-300 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      <Card className="w-[400px] overflow-hidden border border-gray-200 shadow-xl transition-all duration-300 dark:border-gray-800 dark:shadow-2xl">
        {/* Subtle top accent bar */}
        <div className="h-1 bg-gradient-to-r from-red-500 via-red-500 to-orange-500 dark:from-red-600 dark:via-red-600 dark:to-orange-600" />

        <CardContent className="pt-8 pb-8">
          <div className="flex w-full justify-center">
            <div className="relative">
              <div className="absolute inset-0 animate-pulse rounded-full bg-red-500/20 blur-xl dark:bg-red-500/10" />
              <XCircle className="relative size-16 animate-pulse text-red-500 dark:text-red-400" />
            </div>
          </div>

          <div className="mt-6 w-full text-center">
            <h2 className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-2xl font-bold text-transparent dark:from-red-400 dark:to-orange-400">
              Payment Cancelled
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
              No worries, you won&apos;t be charged. Your transaction has been
              cancelled.
            </p>

            {/* Helpful message - theme aware */}
            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-800/50 dark:bg-amber-950/40">
              <p className="flex items-center justify-center gap-1 text-xs text-amber-700 dark:text-amber-300">
                <HelpCircle className="inline-block h-3 w-3" />
                Need help? Contact our support team for assistance.
              </p>
            </div>

            {/* Alternative payment methods suggestion */}
            <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-800/50">
              <p className="flex items-center justify-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                <CreditCard className="h-3 w-3" />
                Try again with a different payment method
              </p>
            </div>

            {/* Action buttons */}
            <div className="mt-6 space-y-3">
              <Link
                href="/"
                className={buttonVariants({
                  className:
                    "group dark:hover:shadow-primary/20 w-full gap-2 rounded-lg transition-all duration-300 hover:shadow-lg",
                  variant: "default"
                })}
              >
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                Go Back to Homepage
              </Link>
            </div>

            {/* Additional helpful tip - theme aware */}
            <div className="mt-6 border-t border-gray-100 pt-4 dark:border-gray-800">
              <p className="text-xs text-gray-500 dark:text-gray-500">
                Having persistent issues? Check your payment method or contact
                your bank.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentCancelled;