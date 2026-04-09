import { getCourseSidebarData } from "@/app/data/course/get-course-sidebar-data";
import { redirect } from "next/navigation";

interface CourseSlugRouteProps {
  params: Promise<{ slug: string }>;
}

export default async function CourseSlugRoute({
  params
}: CourseSlugRouteProps) {
  const { slug } = await params;
  const course = await getCourseSidebarData(slug);
  const firstChapter = course.course.chapter[0];
  const firstLesson = firstChapter.lessons[0];

  if (firstLesson) {
    redirect(`/dashboard/${slug}/${firstLesson.id}`);
  }

  return (
    <div className="flex h-full items-center justify-center text-center">
      <h2 className="mb-2 text-2xl font-bold">No lesson available</h2>
      <p className="text-muted-foreground">This course does not have any lesson yet!</p>
    </div>
  );
}
