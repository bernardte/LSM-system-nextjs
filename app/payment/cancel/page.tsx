import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { XCircle, ArrowLeft, HelpCircle, CreditCard, RefreshCw } from "lucide-react";
import Link from "next/link";

const PaymentCancelled = () => {
  return (
    <div className="w-full min-h-screen flex flex-1 justify-center items-center bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 p-4 transition-colors duration-300">
      <Card className="w-[400px] shadow-xl dark:shadow-2xl border border-gray-200 dark:border-gray-800 overflow-hidden transition-all duration-300">
        {/* Subtle top accent bar */}
        <div className="h-1 bg-gradient-to-r from-red-500 via-red-500 to-orange-500 dark:from-red-600 dark:via-red-600 dark:to-orange-600" />
        
        <CardContent className="pt-8 pb-8">
          <div className="w-full flex justify-center">
            <div className="relative">
              <div className="absolute inset-0 bg-red-500/20 dark:bg-red-500/10 rounded-full blur-xl animate-pulse" />
              <XCircle className="size-16 text-red-500 dark:text-red-400 relative animate-pulse" />
            </div>
          </div>

          <div className="mt-6 text-center w-full">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-red-600 to-orange-600 dark:from-red-400 dark:to-orange-400 bg-clip-text text-transparent">
              Payment Cancelled
            </h2>
            <p className="text-sm mt-3 text-gray-600 dark:text-gray-400 leading-relaxed">
              No worries, you won't be charged. Your transaction has been cancelled.
            </p>
            
            {/* Helpful message - theme aware */}
            <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-950/40 rounded-lg border border-amber-200 dark:border-amber-800/50">
              <p className="text-xs text-amber-700 dark:text-amber-300 flex items-center justify-center gap-1">
                <HelpCircle className="inline-block w-3 h-3" />
                Need help? Contact our support team for assistance.
              </p>
            </div>

            {/* Alternative payment methods suggestion */}
            <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700">
              <p className="text-xs text-gray-600 dark:text-gray-400 flex items-center justify-center gap-2">
                <CreditCard className="w-3 h-3" />
                Try again with a different payment method
              </p>
            </div>

            {/* Action buttons */}
            <div className="mt-6 space-y-3">
              <Link 
                href="/" 
                className={buttonVariants({ 
                  className: "w-full rounded-lg gap-2 group transition-all duration-300 hover:shadow-lg dark:hover:shadow-primary/20",
                  variant: "default"
                })}
              >
                <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
                Go Back to Homepage
              </Link>
            </div>

            {/* Additional helpful tip - theme aware */}
            <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-800">
              <p className="text-xs text-gray-500 dark:text-gray-500">
                Having persistent issues? Check your payment method or contact your bank.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentCancelled;