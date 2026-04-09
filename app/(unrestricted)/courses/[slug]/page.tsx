import { getIndividualCourse } from "@/app/data/course/get-course";
import { RenderDescription } from "@/components/rich-text-editor/RenderDescription";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from "@/components/ui/collapsible";
import { Separator } from "@/components/ui/separator";
import { useConstructUrl } from "@/hooks/use-construct-url";
import {
  IconBook,
  IconCategory,
  IconChartBar,
  IconChevronDown,
  IconClock,
  IconPlayerPlay
} from "@tabler/icons-react";
import { CheckIcon } from "lucide-react";
import Image from "next/image";
import { checkIfCourseBought } from "@/app/data/user/user-is-enrolled";
import Link from "next/link";
import EnrollmentButton from "../../_components/EnrollmentButton";
import { buttonVariants } from "@/components/ui/button";

type SlugPageParams = Promise<{ slug: string }>;

const SlugPage = async ({ params }: { params: SlugPageParams }) => {
  const { slug } = await params;
  const course = await getIndividualCourse(slug);
  const thumbnailUrl = course.fileKey ? useConstructUrl(course.fileKey) : "";
  const totalLessons =
    course.chapter.reduce(
      (total, chapter) => total + chapter.lessons.length,
      0
    ) || 0;
  const isEnrolled = await checkIfCourseBought(course.id);

  return (
    <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-3">
      <div className="order-1 lg:col-span-2">
        <div className="rounde-xl relative aspect-video w-full overflow-hidden shadow-lg">
          <Image
            className="object-cover"
            src={thumbnailUrl ?? ""}
            alt={course.title}
            fill
            priority
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
        </div>

        <div className="mt-4 space-y-6">
          <div className="space-y-4">
            <h1 className="text-3xl font-bold tracking-tight">
              {course.title}
            </h1>
            <p className="text-muted-foreground line-clamp-2 text-lg leading-relaxed">
              {course.smallDescription}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Badge className="flex items-center gap-1 rounded-none px-4 py-2 text-base">
              <IconChartBar className="size-5" />
              {course.level}
            </Badge>
            <Badge className="flex items-center gap-1 rounded-none px-4 py-2 text-base">
              <IconCategory className="size-5" />
              {course.category}
            </Badge>
            <Badge className="flex items-center gap-1 rounded-none px-4 py-2 text-base">
              <IconClock className="size-5" />
              {course.duration} hours
            </Badge>
          </div>

          <Separator className="my-8" />

          <div className="space-y-6">
            <h2 className="text-3xl font-semibold tracking-tight">
              Course Description
            </h2>
            <RenderDescription json={JSON.parse(course.description)} />
          </div>
        </div>

        <div className="mt-12 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-semibold tracking-tight">
              Course Content
            </h2>
            <div className="bg-primary/20 flex items-center gap-2 rounded-md px-3 py-1 font-mono text-sm">
              {course.chapter.length} chapters | {totalLessons} Lesson
              {totalLessons !== 1 ? "s" : ""}
            </div>
          </div>
          <div className="space-y-4">
            {course.chapter.map((chapter, index) => (
              <Collapsible key={chapter.id} defaultOpen={index === 0}>
                <Card className="gap-0 overflow-hidden border-2 p-0 transition-all duration-200 hover:shadow-md">
                  <CollapsibleTrigger>
                    <div>
                      <CardContent className="hover:bg-muted/50 p-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <p className="bg-primary/10 text-primary flex size-10 items-center justify-center rounded-full font-semibold">
                              {index + 1}
                            </p>
                            <div className="">
                              <h3 className="text-left text-xl font-semibold">
                                {chapter.title}
                              </h3>
                              <p className="text-muted-foreground text-sx mt-1 text-left text-sm">
                                {chapter.lessons.length} lesson
                                {chapter.lessons.length !== 1 ? "s" : ""}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-4">
                            <Badge variant="outline" className="text-xs">
                              {chapter.lessons.length} lesson
                              {chapter.lessons.length !== 1 ? "s" : ""}
                            </Badge>
                            <IconChevronDown className="text-muted-foreground size-5" />
                          </div>
                        </div>
                      </CardContent>
                    </div>
                  </CollapsibleTrigger>

                  {/* Open collapsible content transition */}
                  <CollapsibleContent className="data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down overflow-hidden">
                    <div className="bg-muted/20 border-t">
                      <div className="space-y-3 p-6 pt-4">
                        {chapter.lessons.map((lesson, lessonIndex) => (
                          <div
                            key={lesson.id}
                            className="hover:bg-primary/10 transition-colorss flex items-center gap-4 rounded-lg p-3"
                          >
                            <div className="bg-background border-primary/40 flex size-8 items-center justify-center rounded-full border-2">
                              <IconPlayerPlay className="text-muted-foreground group-hover:text-primary size-4 transition-colors" />
                            </div>

                            <div className="flex-1">
                              <p className="text-sm font-medium">
                                {lesson.title}
                              </p>
                              <p className="text-muted-foreground mt-1 text-xs">
                                Lesson {lessonIndex + 1}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CollapsibleContent>
                </Card>
              </Collapsible>
            ))}
          </div>
        </div>
      </div>

      {/* Enrollment Card */}
      <div className="order-2 lg:col-span-1">
        <div className="sticky top-16 pt-7">
          <Card className="rounded-none py-0">
            <CardContent className="p-6">
              <div className="mb-6 flex items-center justify-between">
                <span className="text-lg font-medium">Price:</span>
                <span className="text-primary text-2xl font-bold">
                  {new Intl.NumberFormat("en-MY", {
                    style: "currency",
                    currency: "MYR"
                  }).format(course.price)}
                </span>
              </div>

              <div className="bg-primary/10 mb-6 space-y-3 rounded-lg p-4">
                <h4 className="font-semibold">Course Details</h4>
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <div className="bg-primary/10 text-primary flex size-8 items-center justify-center rounded-full">
                      <IconClock className="size-4" />
                    </div>
                    <div className="">
                      <p className="text-sm font-semibold">Course Duration</p>
                      <p className="text-muted-foreground text-sm">
                        {course.duration} hours
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="bg-primary/10 text-primary flex size-8 items-center justify-center rounded-full">
                      <IconChartBar className="size-4" />
                    </div>
                    <div className="">
                      <p className="text-sm font-semibold">Difficulty Level</p>
                      <p className="text-muted-foreground text-sm">
                        {course.level}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="bg-primary/10 text-primary flex size-8 items-center justify-center rounded-full">
                      <IconCategory className="size-4" />
                    </div>
                    <div className="">
                      <p className="text-sm font-semibold">Course Category</p>
                      <p className="text-muted-foreground text-sm">
                        {course.category}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="bg-primary/10 text-primary flex size-8 items-center justify-center rounded-full">
                      <IconBook className="size-4" />
                    </div>
                    <div className="">
                      <p className="text-sm font-semibold">Total Lessons</p>
                      <p className="text-muted-foreground text-sm">
                        {totalLessons} Lesson{totalLessons !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mb-6 space-y-3">
                <h4 className="">This Course Include: </h4>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2 text-sm">
                    <div className="rounded-full bg-green-500/10 p-1 text-green-500">
                      <CheckIcon className="size-3" />
                    </div>
                    <span>Full Livetime Access</span>
                  </li>
                  <li className="flex items-center gap-2 text-sm">
                    <div className="rounded-full bg-green-500/10 p-1 text-green-500">
                      <CheckIcon className="size-3" />
                    </div>
                    <span>Access on Mobile</span>
                  </li>
                  <li className="flex items-center gap-2 text-sm">
                    <div className="rounded-full bg-green-500/10 p-1 text-green-500">
                      <CheckIcon className="size-3" />
                    </div>
                    <span>Certificate of Completion</span>
                  </li>
                </ul>
              </div>

              {isEnrolled === true ? (
                <Link
                  href={"/dashboard"}
                  className={buttonVariants({ className: "w-full" })}
                >
                  Watch Course
                </Link>
              ) : (
                <EnrollmentButton courseId={course.id} />
              )}
              <p className="text-muted-foreground mt-2 text-center text-sm">
                30 Days Money-Back Guarantee
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SlugPage;
