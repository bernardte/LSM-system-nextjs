"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

const NotFound = () => {
  const router = useRouter();

  return (
    <div className="bg-background flex min-h-screen items-center justify-center px-4">
      <div className="bg-card flex max-w-md flex-col items-center gap-4 rounded-2xl border p-8 text-center shadow-sm">
        <span className="text-7xl font-bold text-primary animate-pulse">404</span>

        <h1 className="text-2xl font-semibold">Page Not Found</h1>

        <p className="text-muted-foreground text-sm">
          Sorry, the page you are looking for doesn’t exist or has been moved.
        </p>

        <div className="mt-4 flex gap-3">
          <Button asChild>
            <Link href="/">Go Home</Link>
          </Button>

          <Button variant="outline" onClick={() => router.back()}>
           Back to Previous
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
