import { ReactNode } from "react";
import { CourseSidebar } from "../_components/CourseSidebar";
import { getCourseSidebarData } from "@/app/data/course/get-course-sidebar-data";

interface CourseLayoutProps {
    params: Promise<{ slug: string }>;
    children: ReactNode;
}

export default async function CourseLayout({ params, children } : CourseLayoutProps){
    const { slug } = await params;
    const { course } = await getCourseSidebarData(slug);

    return (
      <div className="flex flex-1 w-full">
        {/* Sidebar - 30% */}
        <div className="border-border w-80 shrink-0 border-r">
          <CourseSidebar course={course} />
        </div>
        {/* Main Content - 70% */}
        <div className="overflow-auto flex-1">{children}</div>
      </div>
    );
}