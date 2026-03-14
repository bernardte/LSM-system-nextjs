import { getIndividualCourse } from "@/app/data/course/get-course";
import { RenderDescription } from "@/components/rich-text-editor/RenderDescription";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Collapsible, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Separator } from "@/components/ui/separator";
import { useConstructUrl } from "@/hooks/use-construct-url";
import { IconCategory, IconChartBar, IconClock } from "@tabler/icons-react";
import Image from "next/image";

type SlugPageParams = Promise<{ slug: string }>;

const SlugPage = async ({ params }: { params: SlugPageParams }) => {
  const { slug } = await params;
  const course = await getIndividualCourse(slug);
  const thumbnailUrl = course.fileKey ? useConstructUrl(course.fileKey) : "";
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
            <div className="">
              {course.chapter.length} chapters |{" "}
              {course.chapter.reduce(
                (total, chapter) => total + chapter.lessons.length,
                0
              ) || 0}
            </div>
          </div>
          <div className="space-y-4">
            {course.chapter.map((chapter, index) => (
              <Collapsible key={chapter.id} defaultOpen={index === 0}>
                <Card className="overflow-hidden border-2 p-0 transition-all duration-200 hover:shadow-md">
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
                              <p className="text-sm text-muted-foreground mt-1 text-left text-sx">
                                {chapter.lessons.length} lesson
                                {chapter.lessons.length !== 1 ? "s" : ""}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-4">
                            
                          </div>
                        </div>
                      </CardContent>
                    </div>
                  </CollapsibleTrigger>
                </Card>
              </Collapsible>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SlugPage;
