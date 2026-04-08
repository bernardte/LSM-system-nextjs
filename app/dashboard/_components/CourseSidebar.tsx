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

interface CourseSidebarProps {
  course: CourseSidebarDataType["course"];
}

export function CourseSidebar({ course }: CourseSidebarProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="border-border border-b pr-4 pb-4">
        <div className="mb-3 flex items-center gap-3">
          <div className="bg-primary/10 flex size-10 shrink-0 items-center justify-center rounded-lg">
            <Play className="text-primary size-5" />
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="truncate text-base leading-tight font-semibold">
              {course.title}
            </h1>
            <p className="text-muted-foreground mt-1 text-xs">
              {course.category}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">4/10 lessons</span>
          </div>
        </div>

        <Progress value={55} className="h-1.5" />
        <p className="text-muted-foreground text-xs">55% complete</p>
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
                />
              ))}
            </CollapsibleContent>
          </Collapsible>
        ))}
      </div>
    </div>
  );
}
