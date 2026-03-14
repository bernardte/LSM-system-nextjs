import { getAllCourses } from "@/app/data/course/get-all-courses";
import PublicCourseCard from "../_components/PublicCourseCard";

const PublicCoursesPage = () => {
  return (
    <div className="mt-5">
      <div className="mb-10 flex flex-col space-y-2">
        <h1 className="text-3xl font-bold tracking-tighter md:text-4xl">
          Explore Courses
        </h1>
        <p className="text-muted-foreground">
          Discover our wide range of courses designed to help you achieve your
          learning goals.
        </p>
      </div>

      <RenderCourse />
    </div>
  );
};

export default PublicCoursesPage;


const RenderCourse = async () => {
    const courses = await getAllCourses();

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
                <PublicCourseCard key={course.id} data={course}/>
            ))}
        </div>
    )
}
const loadingSkeletonsLayout = () => {
    return (
        <div className=""></div>
    )
}