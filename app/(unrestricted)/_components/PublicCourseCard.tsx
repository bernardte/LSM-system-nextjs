import { PublicCourseType } from "@/app/data/course/get-all-courses";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useConstructUrl } from "@/hooks/use-construct-url";
import { School, TimerIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface PublicCourseCardProps {
  data: PublicCourseType;
}

const PublicCourseCard = ({ data }: PublicCourseCardProps) => {
  const thumbnailUrl = useConstructUrl(data.fileKey);

  return (
    <div className="group relative gap-0 py-0">
      <Badge className="absolute top-2 right-2 z-10">{data.level}</Badge>

      <Image
        src={thumbnailUrl}
        alt={"Thumbail Image of Course"}
        width={600}
        height={400}
        className="aspect-video h-full w-full rounded-t-md object-cover"
      />

      <CardContent className="p-4">
        <Link
          className="group-hover:text-primary line-clamp-2 text-lg font-medium transition-colors hover:underline"
          href={`/courses/${data.slug}`}
        >
          {data.title}
        </Link>

        <p className="text-muted-foreground mt-2 leading-tight line-clamp-2 text-sm">
          {data.smallDescription}
        </p>

        <div className="mt-4 flex items-center gap-x-5">
            <div className="flex items-center gap-x-2">
                <TimerIcon className="size-6 p-1 rounded-md text-primary bg-primary/10"/>
                <p>{data.duration}h</p>
            </div>
            <div className="flex items-center gap-x-2">
                <School className="size-6 p-1 rounded-md text-primary bg-primary/10"/>
                <p>{data.category}</p>
            </div>
        </div>

        <Link href={`/courses/${data.slug}`} className={buttonVariants({ className: "mt-4 w-full" })}>Learn More</Link>
      </CardContent>
    </div>
  );
};

export default PublicCourseCard;

export const PublicCourseCardSkeleton = () => {
    return (
      <Card className="group relatitve gap-0 py-0">
        <div className="absolute top-2 right-2 z-10 flex items-center">
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
        <div className="relative h-fit w-full">
          <Skeleton className="aspect-video w-full rounded-t-xl" />
        </div>

        <CardContent>
          <div className="space-y-2">
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-3/4" />
          </div>

          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>

          <div className="mt-4 flex items-center gap-x-5">
            <div className="flex items-center gap-x-2">
                <Skeleton className="size-6 rounded-md"/>
                <Skeleton className="w-8 h-4" />
            </div>
          </div>

          <Skeleton className="mt-4 w-full h-10 rounded-md"/>
        </CardContent>
      </Card>
    );
}
