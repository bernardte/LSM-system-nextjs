import { AdminCourseType } from "@/app/data/admin/admin-get-courses";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useConstructUrl } from "@/hooks/use-construct-url";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import {
  ArrowRight,
  Eye,
  MoreVertical,
  Pencil,
  School,
  TimerIcon,
  Trash2
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";

const AdminCourseCard = ({ course }: { course: AdminCourseType }) => {
  const thumbnailUrl = useConstructUrl(course.fileKey);

  return (
    <Card className="group relative gap-0 py-0">
      {/* Absolute dropdown menu */}
      <div className="absolute top-2 right-2 z-10">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant={"secondary"}
              size={"icon"}
              className="rounded-none"
            >
              <MoreVertical />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-48 rounded-none">
            <DropdownMenuItem asChild>
              <Link href={`/admin/courses/${course.id}/edit`}>
                <Pencil className="mr-2 size-4" />
                Edit Course
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href={`courses/${course.slug}`}>
                <Eye className="mr-2 size-4" />
                Preview
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href={`/admin/courses/${course.id}/delete`}>
                <Trash2 className="mr-2 size-4 text-destructive" />
                Delete Course
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <Image
        src={thumbnailUrl}
        alt={course.title}
        width={600}
        height={400}
        className="aspect-video h-full w-full rounded-t-lg object-cover"
      />

      <CardContent className="p-4">
        <Link
          href={`/admin/courses/${course.id}/edit`}
          className="group-hover:text-primary line-clamp-2 text-lg font-medium transition-colors hover:underline"
        >
          {course.title}
        </Link>

        <p className="text-muted-foreground line-clamp-2 text-sm">
          {course.smallDescription}
        </p>

        <div className="item-center mt-4 flex gap-x-5">
          <div className="flex items-center gap-x-2">
            <TimerIcon className="text-primary bg-primary/10 size-6 rounded-md p-1" />
            <p className="text-muted-foreground text-sm">{course.duration}h</p>
          </div>
          <div className="flex items-center gap-x-2">
            <School className="text-primary bg-primary/10 size-6 rounded-md p-1" />
            <p className="text-muted-foreground text-sm">{course.level}</p>
          </div>
        </div>

        <Link
          href={`/admin/courses/${course.id}/edit`}
          className={buttonVariants({
            className: "mt-4 w-full rounded-none"
          })}
        >
          Edit Course <ArrowRight className="size-4" />
        </Link>
      </CardContent>
    </Card>
  );
};

export default AdminCourseCard;

export const AdminCourseCardSkeleton = () => {
  return (
    <Card className="group relative py-0 gap-8">
      <div className="absolute top-2 right-2 z-10 flex items-center gap-2">
        {/* Card Header */}
        <Skeleton className="h-6 w-16 rounded-full"/>
        <Skeleton className="size-8 rounded-md" />
      </div>
      <div className="w-full relative h-fit">
        {/* Thumbnail image */}
        <Skeleton className="w-full rounded-t-lg aspect-video object-cover h-[250px]" />
      </div>
      <CardContent>
        {/* title */}
        <Skeleton className="h-6 w-3/4 mb-2 rounded" /> 
        <Skeleton className="h-4 w-full mb-4 rounded" />
        <div className="mt-4 flex items-center gap-x-5">
          {/* Description */}
          <div className="flex items-center gap-x-2">
            <Skeleton className="size-6 rounded-md"/>
            <Skeleton className="h-4 w-10 rounded-md"/>
          </div>
          <div className="flex items-center gap-x-2">
            <Skeleton className="size-6 rounded-md"/>
            <Skeleton className="h-4 w-10 rounded-md"/>
          </div>
        </div> 

        {/* Button */}
        <Skeleton className="mt-4 h-10 w-full rounded"/>
      </CardContent>
    </Card>
  )
}
