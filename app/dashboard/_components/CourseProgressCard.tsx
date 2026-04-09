"use client";

import { enrolledCourseType } from "@/app/data/user/get-enrolled-courses";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useConstructUrl } from "@/hooks/use-construct-url";
import { useCourseProgress } from "@/hooks/use-course-progress";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger
} from "@/components/ui/tooltip";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface CourseProgressCard {
  data: enrolledCourseType;
}

const CourseProgressCard = ({ data }: CourseProgressCard) => {
  const thumbnailUrl = useConstructUrl(data.Course.fileKey);
  const { progressPercentage, totalCompletedLessons, totalLessons } =
    useCourseProgress({ courseData: data.Course });

  return (
    <div className="group relative gap-0 py-0">
      <Badge className="absolute top-2 right-2 z-10">{data.Course.level}</Badge>
      <Image
        src={thumbnailUrl}
        alt={"Thumbail Image of Course"}
        width={600}
        height={400}
        className="aspect-video w-full rounded-t-md object-cover"
      />

      <CardContent className="p-4">
        <Link
          className="group-hover:text-primary line-clamp-2 text-lg font-medium transition-colors hover:underline"
          href={`/dashboard/${data.Course.slug}`}
        >
          {data.Course.title}
        </Link>

        <p className="text-muted-foreground mt-2 mb-2 line-clamp-2 text-sm leading-tight">
          {data.Course.smallDescription}
        </p>

        <div className="space-y-4 mt-5">
          <div className="mb-1 flex justify-between text-sm">
            <p className="font-semibold">Progress:</p>
            <p className="font-semibold">{progressPercentage}%</p>
          </div>

          {/* Modern Progress Bar */}
          <div className="relative">
            <div className="bg-muted h-2 w-full overflow-hidden rounded-full">
              <div
                className="from-primary/70 via-primary to-primary h-full rounded-full bg-gradient-to-r transition-all duration-700 ease-out"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>

            {/* Glow effect using primary */}
            <div
              className="bg-primary/40 absolute top-0 h-2 rounded-full blur-sm transition-all duration-700"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>

          {/* Footer Info */}
          <div className="mt-2 flex justify-between text-[11px]">
            <span className="text-muted-foreground">
              {totalCompletedLessons} of {totalLessons} lessons
            </span>
            <span className="text-muted-foreground">
              {progressPercentage === 100 ? "Completed 🎉" : "Keep going"}
            </span>
          </div>
        </div>

        {progressPercentage !== 100 ? (
          <Link
            href={`/dashboard/${data.Course.slug}`}
            className={buttonVariants({ className: "rounded-none mt-4 w-full" })}
          >
            <span className="font-semibold">Continue Learn</span>
          </Link>
        ) : (
          <Tooltip>
            <TooltipTrigger asChild>
              <Link
                href={`/dashboard/${data.Course.slug}`}
                className={buttonVariants({
                  variant: "default",
                  className:
                    "mt-4 w-full rounded-lg rounded-none bg-gradient-to-r from-emerald-500 to-emerald-600 font-semibold text-white shadow-md shadow-emerald-300/30 transition-all duration-300 hover:from-emerald-600 hover:to-emerald-700 focus:ring-4 focus:ring-emerald-300 dark:shadow-emerald-900/40"
                })}
              >
                Completed
              </Link>
            </TooltipTrigger>
            <TooltipContent
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium shadow-lg",
                "text-primary border border-gray-200 bg-white",
                "dark:border-gray-700 dark:bg-gray-800",
                "dark:shadow-gray-900/50"
              )}
            >
              You’ve completed this course! Feel free to explore and review
              anytime.
            </TooltipContent>
          </Tooltip>
        )}
      </CardContent>
    </div>
  );
};

export default CourseProgressCard;

export const CourseProgressCardSkeleton = () => {
  return (
    <Card className="group relatitve gap-0 py-0">
      <div className="absolute top-2 right-2 z-10 flex items-center">
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <div className="relative h-fit w-full">
        <Skeleton className="aspect-video w-full rounded-t-xl" />
      </div>

      <CardContent className="p-4">
        <div className="space-y-2">
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-3/4" />
        </div>

        <div className="mt-4 flex items-center gap-x-5">
          <div className="flex items-center gap-x-2">
            <Skeleton className="size-6 rounded-md" />
            <Skeleton className="h-4 w-8" />
          </div>
        </div>

        <Skeleton className="mt-4 h-10 w-full rounded-md" />
      </CardContent>
    </Card>
  );
};
