"use client";
import { CourseSidebarDataType } from "@/app/data/course/get-course-sidebar-data";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from "@/components/ui/collapsible";
import { Progress } from "@/components/ui/progress";
import { ChevronRight, Play } from "lucide-react";
import LessonItem from "./LessonItem";
import { usePathname } from "next/navigation";
import { useCourseProgress } from "@/hooks/use-course-progress";

interface CourseSidebarProps {
  course: CourseSidebarDataType["course"];
}

export function CourseSidebar({ course }: CourseSidebarProps) {
  const pathname = usePathname();
  const currentLessonId = pathname.split("/").pop();
  const { totalCompletedLessons, progressPercentage, totalLessons } =
    useCourseProgress({ courseData: course });

  return (
    <div className="flex h-full flex-col">
      <div className="border-border border-b pr-4 pb-5">
        <div className="mb-4 flex items-center gap-3">
          <div className="bg-primary/10 flex size-10 shrink-0 items-center justify-center rounded-xl shadow-sm">
            <Play className="text-primary size-5" />
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="truncate text-base font-semibold">{course.title}</h1>
            <p className="text-muted-foreground mt-1 text-xs">
              {course.category}
            </p>
          </div>
        </div>

        {/* Progress Header */}
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Your Progress</span>
          <span className="bg-primary/10 text-primary rounded-full px-2 py-0.5 text-[11px] font-semibold">
            {progressPercentage}%
          </span>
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

      <div className="space-y-3 py-4 pr-4">
        {course.chapter.map((chapter, index) => (
          <Collapsible key={chapter.id} defaultOpen={index === 0}>
            <CollapsibleTrigger asChild>
              <Button
                variant={"outline"}
                className="group flex h-auto w-full items-center gap-2 rounded-none p-3"
              >
                <div className="shrink-0 transform transition ease-in-out group-data-[state=open]:rotate-90">
                  <ChevronRight className="text-primary size-4" />
                </div>

                <div className="min-w-0 flex-1 text-left">
                  <p className="text-foreground truncate text-sm font-semibold">
                    {chapter.position}. {chapter.title}
                  </p>

                  <p className="text-muted-foreground mt-1 truncate text-[10px] font-medium">
                    {chapter.lessons.length} lessons
                  </p>
                </div>
              </Button>
            </CollapsibleTrigger>

            <CollapsibleContent className="data-[state=opened]:animate-fade-in data-[state=closed]:animate-fade-out mt-3 space-y-3 border-l-2 pl-6 transition duration-200 ease-in-out">
              {chapter.lessons.map((lesson) => (
                <LessonItem
                  key={lesson.id}
                  lesson={lesson}
                  slug={course.slug}
                  isActive={currentLessonId === lesson.id}
                  complete={
                    lesson.lessonProgress.find(
                      (progress) => progress.lessonId === lesson.id
                    )?.complete || false
                  }
                />
              ))}
            </CollapsibleContent>
          </Collapsible>
        ))}
      </div>
    </div>
  );
}
