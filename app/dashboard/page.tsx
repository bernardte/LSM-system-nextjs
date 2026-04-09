import EmptyState from "@/components/general/EmptyState";
import { getAllCourses } from "../data/course/get-all-courses";
import { getEnrolledCourses } from "../data/user/get-enrolled-courses";
import PublicCourseCard from "../(unrestricted)/_components/PublicCourseCard";
import CourseProgressCard from "./_components/CourseProgressCard";

export default async function DashboardPage() {
  const [courses, enrolledCourses] = await Promise.all([
    getAllCourses(),
    getEnrolledCourses()
  ]);

  const notEnrolledCourse = courses.filter(
    (course) => !enrolledCourses.some(({ Course }) => course.id === Course.id)
  );

  const allAvailableCourseEnrolled = notEnrolledCourse.length === 0;

  return (
    <>
      <div className="flex flex-col space-y-12 p-4">
        <section className="flex flex-col gap-2 p-4">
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
              {enrolledCourses.map((Course) => (
                <CourseProgressCard data={Course} key={Course.Course.id} />
              ))}
            </div>
          )}
        </section>

        <section className="flex flex-col gap-2 p-4">
            <h1 className="text-3xl font-bold">Available Course</h1>
            <p className="text-muted-foreground">
              Here you can see all the courses available on the platform
            </p>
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
