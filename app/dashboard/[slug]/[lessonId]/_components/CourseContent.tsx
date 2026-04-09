"use client";

import { LessonContentType } from "@/app/data/course/get-lesson-content";
import { RenderDescription } from "@/components/rich-text-editor/RenderDescription";
import { Button } from "@/components/ui/button";
import { tryCatch } from "@/hooks/try-catch";
import { useConfetti } from "@/hooks/use-confetti";
import { useConstructUrl } from "@/hooks/use-construct-url";
import { CheckCircle, VideoOffIcon } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { markLessonComplete } from "../action";

interface CourseContentProps {
  data: LessonContentType;
}

export function CourseContent({ data }: CourseContentProps) {
  const [pending, startTransition] = useTransition();
  const { triggerConfetti } = useConfetti();
  function VideoPlayer({
    thumbnailKey,
    videoKey
  }: {
    thumbnailKey: string;
    videoKey: string;
  }) {
    const videoUrl = useConstructUrl(videoKey);
    const thumbailUrl = useConstructUrl(thumbnailKey);

    if (!videoKey) {
      return (
        <div className="bg-muted flex aspect-video flex-col items-center justify-center rounded-lg">
          <VideoOffIcon className="text-primary mx-auto mb-4 size-16" />
          <p className="text-muted-foreground font-medium">
            This lesson does not have a video yet
          </p>
        </div>
      );
    }

    return (
      <div className="relative aspect-video overflow-hidden rounded-lg bg-black">
        <video
          controls
          poster={thumbailUrl}
          className="h-full w-full object-cover"
        >
          <source src={videoUrl} type="video/mp4" />
          <source src={videoUrl} type="video/mebm" />
          <source src={videoUrl} type="video/ogg" />
          Your browser does not support the video tag.
        </video>
      </div>
    );
  }
  // 2. Define a submit handler.
  const onSubmit = async () => {
    startTransition(async () => {
      const { data: result, error } = await tryCatch(
        markLessonComplete(data.id, data.chapter.course.slug)
      );

      if (error) {
        toast.error("An unexpected error occured. Please try again.");
      }

      if (result?.status === "success") {
        toast.success(result.message);
        triggerConfetti();
      } else if (result?.status === "error") {
        toast.error(result.message);
      }
    });
  };

  //   Main content
  return (
    <div className="bg-background flex h-full flex-col pl-6">
      <VideoPlayer
        thumbnailKey={data.thumbnailKey ?? ""}
        videoKey={data.videoKey ?? ""}
      />

      {/* Action Button - completed Button */}
      <div className="border-b py-4">
        {data.lessonProgress.length > 0 ? (
          <Button variant={"outline"} className="pointer-events-none rounded-none bg-green-500/10 text-green-500">
            <CheckCircle className="mr-2 size-4 text-green-500" />
            Completed
          </Button>
        ) : (
          <Button
            variant={"outline"}
            className="rounded-none"
            onClick={onSubmit}
            disabled={pending}
          >
            <CheckCircle className="mr-2 size-4 text-green-500" />
            <span className="font-semibold text-green-500">
              Mark as Complete
            </span>
          </Button>
        )}
      </div>

      <div className="space-y-3 pt-3">
        <h1 className="text-foreground text-3xl font-bold tracking-tight">
          {data.title}
        </h1>
        {data.description && (
          <RenderDescription json={JSON.parse(data.description)} />
        )}
      </div>
    </div>
  );
}
