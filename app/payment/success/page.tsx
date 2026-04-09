"use client";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useConfetti } from "@/hooks/use-confetti";
import { CheckCircle, ArrowLeft, HelpCircle, Receipt, LayoutDashboard } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

const PaymentSuccess = () => {

    const { triggerConfetti } = useConfetti();

    useEffect(() => {
        triggerConfetti();
    }, [triggerConfetti]);

  return (
    <div className="w-full min-h-screen flex flex-1 justify-center items-center bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 p-4 transition-colors duration-300">
      <Card className="w-[400px] shadow-xl dark:shadow-2xl border border-gray-200 dark:border-gray-800 overflow-hidden transition-all duration-300">
        {/* Subtle top accent bar - Green for success */}
        <div className="h-1 bg-gradient-to-r from-green-500 via-green-500 to-emerald-500 dark:from-green-600 dark:via-green-600 dark:to-emerald-600" />
        
        <CardContent className="pt-8 pb-8">
          <div className="w-full flex justify-center">
            <div className="relative">
              <div className="absolute inset-0 bg-green-500/20 dark:bg-green-500/10 rounded-full blur-xl animate-pulse" />
              <CheckCircle className="size-16 text-green-500 dark:text-green-400 relative animate-pulse" />
            </div>
          </div>

          <div className="mt-6 text-center w-full">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 dark:from-green-400 dark:to-emerald-400 bg-clip-text text-transparent">
              Payment Successful!
            </h2>
            <p className="text-sm mt-3 text-gray-600 dark:text-gray-400 leading-relaxed">
              Thank you for your purchase! Your transaction has been completed successfully.
            </p>
            
            {/* Order confirmation message */}
            <div className="mt-4 p-3 bg-green-50 dark:bg-green-950/40 rounded-lg border border-green-200 dark:border-green-800/50">
              <p className="text-xs text-green-700 dark:text-green-300 flex items-center justify-center gap-1">
                <Receipt className="inline-block w-3 h-3" />
                Order confirmation sent to your email
              </p>
            </div>

            {/* Action buttons */}
            <div className="mt-6 space-y-3">
              <Link 
                href="/dashboard/orders" 
                className={buttonVariants({ 
                  className: "w-full rounded-lg gap-2 group transition-all duration-300 hover:shadow-lg dark:hover:shadow-green-500/20",
                  variant: "default"
                })}
              >
                <Receipt className="w-4 h-4 transition-transform group-hover:scale-110" />
                View Order Details
              </Link>
              
              <div className="flex gap-3">
                <Link 
                  href="/" 
                  className={buttonVariants({ 
                    className: "flex-1 rounded-lg gap-2 group",
                    variant: "outline"
                  })}
                >
                  <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
                  Home
                </Link>
                
                <Link 
                  href="/dashboard" 
                  className={buttonVariants({ 
                    className: "flex-1 rounded-lg gap-2 group",
                    variant: "secondary"
                  })}
                >
                  <LayoutDashboard className="w-4 h-4 transition-transform group-hover:translate-y-0.5" />
                  Dashboard
                </Link>
              </div>
            </div>

            {/* Additional helpful information */}
            <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-800">
              <p className="text-xs text-gray-500 dark:text-gray-500 flex items-center justify-center gap-1">
                <HelpCircle className="w-3 h-3" />
                Need help with your order? Contact our support team
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentSuccess;