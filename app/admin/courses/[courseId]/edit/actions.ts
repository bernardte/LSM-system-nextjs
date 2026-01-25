"use server";

import { requireAdmin } from "@/app/data/admin/require-admin";
import arcjet, { detectBot, fixedWindow } from "@/lib/arcjet/arcjet";
import { prisma } from "@/lib/prisma/db";
import { ApiResponse } from "@/lib/types";
import { chapterSchema, ChapterSchemaType, courseSchema, CourseSchemaType, lessonSchema, LessonSchemaType } from "@/lib/zod/zodSchema";
import { request } from "@arcjet/next";
import { revalidatePath } from "next/cache";

const aj = arcjet
  .withRule(
    detectBot({
      mode: "LIVE",
      allow: []
    })
  )
  .withRule(
    fixedWindow({
      mode: "LIVE",
      window: "1m",
      max: 5
    })
  );

export const editCourse = async (
  data: CourseSchemaType,
  courseId: string
): Promise<ApiResponse> => {
  const user = await requireAdmin();
  //* Access request data that Arcjet needs when you call `protect()` similarly
  //* to `await headers()` and `await cookies()` in `next/headers`
  const req = await request();
  try {
    const decision = await aj.protect(req, {
      fingerprint: user.user.id as string
    });

    if (decision.isDenied()) {
      if (decision.reason.isRateLimit()) {
        return {
          status: "error",
          message: "You have been blocked due to rate limitting",
          success: false
        };
      } else {
        return {
          status: "error",
          message: "You are a bot! if this is a mistake contact our support",
          success: false
        };
      }
    }
    const result = courseSchema.safeParse(data);

    if (!result.success) {
      return {
        status: "error",
        message: "Invalid Data",
        success: false
      };
    }

    await prisma.course.update({
      where: {
        id: courseId,
        userId: user.user.id
      },
      data: {
        ...result.data
      }
    });
    return {
      status: "success",
      message: "Course update successfully",
      success: true
    };
  } catch (error) {
    return {
      status: "error",
      message: "Internal Server Error",
      success: false
    };
  }
};

export const reorderLessons = async (
  chapterId: string,
  lessons: { id: string; position: number }[],
  courseId: string
): Promise<ApiResponse> => {
  await requireAdmin();

  try {
    if (!lessons || lessons.length === 0) {
      return {
        status: "error",
        message: "No Lessons present to reorder",
        success: false
      };
    }

    const updates = lessons.map((lesson) =>
      prisma.lesson.update({
        where: {
          id: lesson.id,
          chapterId: chapterId
        },
        data: {
          position: lesson.position
        }
      })
    );

    //! execute all update in a transaction to ensure data, not calling the database multiple times similiar to Promise.all.
    await prisma.$transaction(updates);

    //! revalidate the path to reflect next js cache changes on the frontend UI after the database update.
    revalidatePath(`/admin/courses/${courseId}/edit`);

    return {
      status: "success",
      message: "Lessons reordered successfully",
      success: true
    };
  } catch (error) {
    return {
      status: "error",
      message: "Failed to reorder lessons",
      success: false
    };
  }
};

export const reorderChapters = async (
  courseId: string,
  chapters: { id: string; position: number }[]
): Promise<ApiResponse> => {
  await requireAdmin();

  try {
    if (!chapters || chapters.length === 0) {
      return {
        status: "error",
        message: "No chapters present to reorder",
        success: false
      };
    }

    const updates = chapters.map((chapter) =>
      prisma.chapter.update({
        where: {
          id: chapter.id,
          courseId: courseId
        },
        data: {
          position: chapter.position
        }
      })
    );

    //! bundle all update in one database call to ensure data consistency
    await prisma.$transaction(updates);

    revalidatePath(`/admin/courses/${courseId}/edit`);

    return {
      status: "success",
      message: "Chapters reordered successfully",
      success: true
    };
  } catch (error) {
    return {
      status: "error",
      message: "Failed to reorder chapters",
      success: false
    };
  }
};

export const createChapter = async(values: ChapterSchemaType): Promise<ApiResponse> => {
  await requireAdmin();
  try {
    const result = chapterSchema.safeParse(values);
    if(!result?.success){
      return {
        status: "error",
        message: "Invalid Data",
        success: false,
      };
    }

    await prisma.$transaction(async(tx) => {
      const maxPosition = await tx.chapter.findFirst({
        where: {
          courseId: result.data.courseId
        },
        select: {
          position: true,
        },
        orderBy: {
          position: "desc"
        }
      });

      await tx.chapter.create({
        data: {
          title: result.data.name,
          courseId: result.data.courseId,
          position: (maxPosition?.position ?? 0) + 1,
        }
      });
    });

    revalidatePath(`/admin/courses/${result.data.courseId}/edit`);

    return {
      status: "success",
      message: "Chapter created successfully",
      success: true,
    }
  } catch (error) {
    return {
      status: "error",
      message: "Failed to create chapter",
      success: false,
    };
  }
}

export const createLesson = async(values: LessonSchemaType): Promise<ApiResponse> => {
  await requireAdmin();
  try {
    const result = lessonSchema.safeParse(values);
    if (!result?.success) {
      return {
        status: "error",
        message: "Invalid Data",
        success: false
      };
    }

    await prisma.$transaction(async (tx) => {
      const maxPosition = await tx.lesson.findFirst({
        where: {
          chapterId: result.data.chapterId
        },
        select: {
          position: true
        },
        orderBy: {
          position: "desc"
        }
      });

      await tx.lesson.create({
        data: {
          title: result.data.name,
          description: result.data.description,
          videoKey: result.data.videoKey,
          thumbnailKey: result.data.thumbnailKey,
          chapterId: result.data.chapterId,
          position: (maxPosition?.position ?? 0) + 1
        }
      });
    });
    
    revalidatePath(`/admin/courses/${result.data.courseId}/edit`);

    return {
      status: "success",
      message: "Lesson created successfully",
      success: true
    };
  } catch (error) {
    return {
      status: "error",
      message: "Failed to create Lesson",
      success: false
    };
  }
}

export const deleteLesson = async ({
  chapterId,
  courseId,
  lessonId
}: {
  chapterId: string;
  courseId: string;
  lessonId: string;
}): Promise<ApiResponse> => {
  await requireAdmin();
  try {
    //! find all lessons in the chapter
    const chapterWithLessons = await prisma.chapter.findUnique({
      where: {
        id: chapterId
      },
      select: {
        lessons: {
          orderBy: {
            position: "asc"
          },
          select: {
            id: true,
            position: true
          }
        }
      }
    });

    if (!chapterWithLessons) {
      return {
        status: "error",
        message: "lesson not found in the chapter",
        success: false
      };
    }

    const lessons = chapterWithLessons.lessons;
    //! Find the lesson to be deleted
    const lessonToDelete = lessons.find((lesson) => lesson.id === lessonId);

    if (!lessonToDelete) {
      return {
        status: "error",
        message: "Lesson not found",
        success: false
      };
    }

    //! Get remaining lessons before deletion to reorder
    const remainingLessons = lessons.filter((lesson) => lesson.id !== lessonId);
    //! Reorder the remaining lessons, starting from position 1, omitting the deleted lesson's position (overwrite positions)
    const updates = remainingLessons.map((lesson, index) => {
      return prisma.lesson.update({
        where: {
          id: lesson.id
        },
        data: {
          position: index + 1
        }
      });
    });

    //! Delete the lesson and update positions in a single transaction
    await prisma.$transaction([
      ...updates,
      prisma.lesson.delete({
        where: {
          id: lessonId,
          chapterId: chapterId
        }
      })
    ]);
    revalidatePath(`/admin/courses/${courseId}/edit`);

    return {
      status: "success",
      message: "Lesson deleted successfully",
      success: true
    };
  } catch (error) {
    return {
      status: "error",
      message: "Failed to delete lesson",
      success: false
    };
  }
};

export const deleteChapter = async ({
  chapterId,
  courseId,
}: {
  chapterId: string;
  courseId: string;
}): Promise<ApiResponse> => {
  await requireAdmin();
  try {
    //! find all courses in the chapter
    const courseWithChapters = await prisma.course.findUnique({
      where: {
        id: courseId
      },
      select: {
        chapter: {
          orderBy: {
            position: "asc"
          },
          select: {
            id: true,
            position: true
          }
        }
      }
    });

    if (!courseWithChapters) {
      return {
        status: "error",
        message: "Course not found",
        success: false
      };
    }

    const chapters = courseWithChapters.chapter;
    //! Find the chapter to be deleted
    const chapterToDelete = chapters.find((chapter) => chapter.id === chapterId);

    if (!chapterToDelete) {
      return {
        status: "error",
        message: "Chapter not found in the course",
        success: false
      };
    }

    //! Get remaining chapters before deletion to reorder
    const remainingChapters = chapters.filter((chapter) => chapter.id !== chapterId);
    //! Reorder the remaining chapters, starting from position 1, omitting the deleted chapter's position (overwrite positions)
    const updates = remainingChapters.map((chapter, index) => {
      return prisma.chapter.update({
        where: {
          id: chapter.id
        },
        data: {
          position: index + 1
        }
      });
    });

    //! Delete the chapter and update positions in a single transaction
    await prisma.$transaction([
      ...updates,
      prisma.chapter.delete({
        where: {
          id: chapterId
        }
      })
    ]);

    revalidatePath(`/admin/courses/${courseId}/edit`);

    return {
      status: "success",
      message: "Chapter deleted successfully",
      success: true
    };
  } catch (error) {
    return {
      status: "error",
      message: "Failed to delete chapter",
      success: false
    };
  }
};
