import EmptyState from "@/components/general/EmptyState";
import { getAllCourses } from "../data/course/get-all-courses";
import { getEnrolledCourses } from "../data/user/get-enrolled-courses";
import PublicCourseCard from "../(unrestricted)/_components/PublicCourseCard";
import Link from "next/link";

export default async function DashboardPage() {
  const [courses, enrolledCourses] = await Promise.all([
    getAllCourses(),
    getEnrolledCourses()
  ]);

  const notEnrolledCourse = courses.filter(
  (course) =>
    !enrolledCourses.some(
      ({ Course }) => course.id === Course.id
    )
  );

  const allAvailableCourseEnrolled = notEnrolledCourse.length === 0

  return (
    <>
      <div className="mb-5 flex flex-col gap-2">
        <h1 className="text-3xl font-bold">Enrolled Courses</h1>
        <p className="text-muted-foreground">
          Here you can see all the courses you have access to
        </p>

        {enrolledCourses.length === 0 ? (
          <EmptyState
            title="No course purchased"
            description="You have not purchased any courses yet"
            buttonText="Browse Courses"
            href="/courses"
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {enrolledCourses.map(
              ({ Course: course }) => (
                <div key={course.id} className="w-full">
                  <Link key={course.id} href={`/dashboard/${course.slug}`}>{course.title}</Link>
                </div>
              )
            )}
          </div>
        )}

        <section className="mt-10">
          <div className="mb-5 flex flex-col gap-2">
            <h1 className="text-3xl font-bold">Available Course</h1>
            <p className="text-muted-foreground">
              Here you can see all the courses available on the platform
            </p>
          </div>

          {allAvailableCourseEnrolled ? (
            <EmptyState
              title="No course available"
              description="You have purchase all available courses"
              buttonText="Browse Courses"
              href="/courses"
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {notEnrolledCourse.map((course) => (
                <PublicCourseCard key={course.id} data={course} />
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
