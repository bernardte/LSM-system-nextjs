import { LessonContentType } from "@/app/data/course/get-lesson-content";
import { RenderDescription } from "@/components/rich-text-editor/RenderDescription";
import { Button } from "@/components/ui/button";
import { useConstructUrl } from "@/hooks/use-construct-url";
import { BookIcon, CheckCircle, VideoOffIcon } from "lucide-react";

interface CourseContentProps {
  data: LessonContentType;
}

export function CourseContent({ data }: CourseContentProps) {
  function VideoPlayer({
    thumbnailKey,
    videoKey
  }: {
    thumbnailKey: string;
    videoKey: string;
  }) {
    const videoUrl = useConstructUrl(videoKey);
    const thumbailKey = useConstructUrl(thumbnailKey);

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
        <div className="aspect-video bg-black rounded-lg relative overflow-hidden">
            <video src={videoUrl} />
        </div>
    )
  }
  return (
    <div className="bg-background flex h-full flex-col pl-6">
      <VideoPlayer
        thumbnailKey={data.thumbnailKey ?? ""}
        videoKey={data.videoKey ?? ""}
      />

      {/* Action Button - completed Button */}
      <div className="border-b py-4">
        <Button variant={"outline"}>
          <CheckCircle className="mr-2 size-4 text-green-500" />
          <span className="font-semibold text-green-500">Mark as Complete</span>
        </Button>
      </div>

      <div className="">
        <h1>{data.title}</h1>
        {data.description && (
          <RenderDescription json={JSON.parse(data.description)} />
        )}
      </div>
    </div>
  );
}
