import { adminGetLesson } from "@/app/data/admin/admin-get-lesson";
import LessonForm from "./_components/LessonForm";

type Params = Promise<{
    courseId: string;
    chapterId: string;
    lessonId: string;
}>; 

const LessonIdPage = async ({ params } : { params: Params }) => {
    const { chapterId, courseId, lessonId } = await params;
    const lesson = await adminGetLesson(lessonId);

    console.log(lesson);
    return (
        <LessonForm data={lesson} chapterId={chapterId} courseId={courseId} />
    );
}

export default LessonIdPage;