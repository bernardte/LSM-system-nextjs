"use client";

import { CourseSidebarDataType } from "@/app/data/course/get-course-sidebar-data";
import { useMemo } from "react";

interface useProgressProps {
  courseData: CourseSidebarDataType["course"];
}

interface CourseProgressResult {
  totalLessons: number;
  totalCompletedLessons: number;
  progressPercentage: number;
}

//! track user progress on a specific course
export function useCourseProgress({
  courseData
}: useProgressProps): CourseProgressResult {
  return useMemo(() => {
    let totalLessons = 0;
    let totalCompletedLessons = 0;

    courseData.chapter.forEach((chapter) => {
      chapter.lessons.forEach((lesson) => {
        totalLessons++;

        // check if the lesson is completed
        const isCompleted = lesson.lessonProgress.some(
          (progress) => progress.lessonId === lesson.id && progress.complete
        );

        if (isCompleted) {
          totalCompletedLessons++;
        }
      });
    });

    const progressPercentage =
      totalLessons > 0
        ? Math.round((totalCompletedLessons / totalLessons) * 100)
        : 0;

    return {
      totalLessons,
      totalCompletedLessons,
      progressPercentage
    };
  }, [courseData]);
}
