import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Check, Play } from "lucide-react";
import Link from "next/link";

interface LessonItemProps {
  lesson: {
    id: string;
    title: string;
    position: number;
    description: null | string;
  };
  slug: string;
  isActive?: boolean;
  complete: boolean;
}

export default function LessonItem({
  lesson,
  slug,
  isActive,
  complete: lessonCompleted
}: LessonItemProps) {

  return (
    <Link
      className={buttonVariants({
        variant: lessonCompleted ? "secondary" : "outline",
        className: cn(
          "h-auto w-full justify-start rounded-none p-2.5 transition-all",
          lessonCompleted &&
            "border-green-300 bg-green-100 text-green-800 hover:bg-green-200 dark:border-green-700 dark:bg-green-900/30 dark:text-green-200 dark:hover:bg-green-900/50",
          isActive &&
            !lessonCompleted &&
            "bg-primary/10 dark:bg-primary/20 border-primary/50 hover:bg-primary/20 dark:hover:bg-primary/30 text-primary"
        )
      })}
      href={`/dashboard/${slug}/${lesson.id}`}
    >
      <div className="flex w-full min-w-0 items-center gap-2.5">
        <div className="shrink-0">
          {lessonCompleted ? (
            <div className="flex size-5 items-center justify-center rounded-full bg-green-600 dark:bg-green-500">
              <Check className="size-3 text-white" />
            </div>
          ) : (
            <div
              className={cn(
                "bg-background flex size-5 items-center justify-center rounded-full border-2",
                isActive
                  ? "border-primary bg-primary/10 dark:bg-primary/20"
                  : "border-muted-foreground/60"
              )}
            >
              <Play
                className={cn(
                  "size-2.5 fill-current",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}
              />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 text-left space-y-2">
          <p
            className={cn(
              "truncate text-xs font-medium",
              lessonCompleted ? "text-green-800 dark:text-green-200" : isActive ? "text-primary font-semibold" : "text-foreground"
            )}
          >
            {lesson.position}. {lesson.title}
          </p>
          {lessonCompleted && (
            <p className="text-[10px] font-semibold text-green-700">
              Completed
            </p>
          )}

          {isActive && !lessonCompleted && <p className="text-[10px] text-primary">Current Watching</p> }
        </div>
      </div>
    </Link>
  );
}
