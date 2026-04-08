"use client";
import { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  MouseSensor,
  rectIntersection,
  TouchSensor,
  useSensor,
  useSensors,
  DraggableSyntheticListeners,
  DragEndEvent
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy
} from "@dnd-kit/sortable";
import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { AdminCourseSingularType } from "@/app/data/admin/admin-get-course";
import { cn } from "@/lib/utils";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import {
  ChevronDown,
  ChevronRight,
  FileText,
  GripVertical,
  Trash2
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { reorderChapters, reorderLessons } from "../actions";
import DeleteLesson from "./DeleteLesson";
import DeleteChapter from "./DeleteChapter";
import NewChapterModal from "./NewChapterModal";
import NewLessonModal from "./NewLessonModal";
interface CourseStructureProps {
  data: AdminCourseSingularType;
}

interface SortableItemProps {
  id: string;
  children: (listeners: DraggableSyntheticListeners) => ReactNode;
  className?: string;
  data?: {
    type: "chapter" | "lesson";
    chapterId?: string; //* only relevant for lessons, due to we need to know which chapter lesson is being dragged from.
  };
}

const CourseStructure = ({ data }: CourseStructureProps) => {
  const initialItems =
    data.chapter.map((chapter) => ({
      id: chapter.id,
      title: chapter.title,
      order: chapter.position,
      isOpen: true, // default chapters to open
      lessons: chapter.lessons.map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        order: lesson.position
      }))
    })) || [];

  const [items, setItems] = useState(initialItems);
  console.log(items);

  const handleDragEnd = (event: DragEndEvent) => {
    //! active is the item being dragged
    //! over is the item being dragged over and potentially swapped with
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const activeId = active.id;
    const overId = over.id;

    //? Determine if we're dragging a chapter or a lesson
    const activeType = active.data.current?.type as "chapter" | "lesson";
    const overType = over.data.current?.type as "chapter" | "lesson";
    const courseId = data.id;

    if (activeType === "chapter") {
      let targetChapterId = null;

      if (overType === "chapter") {
        //* scenario !: if user dragged chapter over another chapter
        targetChapterId = overId;
      } else if (overType === "lesson") {
        //* scenario 2: if user dragged chapter over a lesson, we need to get the chapterId of the lesson being dragged over
        targetChapterId = over.data.current?.chapterId ?? null;
      }

      if (!targetChapterId) {
        toast.error("Could not determine target chapter for reordering.");
        return;
      }

      const oldIndex = items.findIndex((chapter) => chapter.id === activeId);
      const newIndex = items.findIndex(
        (chapter) => chapter.id === targetChapterId
      );

      if (oldIndex === -1 || newIndex === -1) {
        toast.error("Could not determine chapter indices for reordering.");
        return;
      }

      const chaptersNewOrder = arrayMove(items, oldIndex, newIndex);
      const updatedChapterForState = chaptersNewOrder.map((chapter, index) => ({
        ...chapter,
        order: index + 1
      }));

      //TODO: Call API to update chapter order in backend
      const previousItems = [...items];
      setItems(updatedChapterForState);

      if (courseId) {
        const chapterToUpdate = updatedChapterForState.map((chapter) => ({
          id: chapter.id,
          position: chapter.order
        }));

        //! To delay execution and control when the promise starts.
        const reorderChaptersPromise = () =>
          reorderChapters(courseId, chapterToUpdate);

        toast.promise(reorderChaptersPromise(), {
          loading: "Reordering Chapters...",
          success: (result) => {
            if (result.success) {
              return result.message;
            }

            throw new Error(result.message); //* force rejection
          },
          error: () => {
            // Revert state on error
            setItems(previousItems);
            return "Failed to reorder chapters.";
          }
        });
      }
    }

    if (activeType === "lesson" && overType === "lesson") {
      const chapterId = active.data.current?.chapterId;
      const overChapterId = over.data.current?.chapterId;

      // * scenario: user only allowed to reorder lessons within the same chapter
      if (!chapterId || chapterId !== overChapterId) {
        toast.error("Lesson move between chapters is not supported yet.");
        return;
      }

      const chapterIndex = items.findIndex(
        (chapter) => chapter.id === chapterId
      );

      if (chapterIndex === -1) {
        toast.error("Could not determine chapter for lesson reordering.");
        return;
      }

      const chapterToUpdate = items[chapterIndex];
      const oldLessonIndex = chapterToUpdate.lessons.findIndex(
        (lesson) => lesson.id === activeId
      );
      const newLessonIndex = chapterToUpdate.lessons.findIndex(
        (lesson) => lesson.id === overId
      );

      if (oldLessonIndex === -1 || newLessonIndex === -1) {
        toast.error("Could not determine lesson indices for reordering.");
        return;
      }

      const reorderedLessons = arrayMove(
        chapterToUpdate.lessons,
        oldLessonIndex,
        newLessonIndex
      );
      const updatedLessonForState = reorderedLessons.map((lesson, index) => ({
        ...lesson,
        order: index + 1
      }));

      const newItems = [...items];
      newItems[chapterIndex] = {
        ...chapterToUpdate,
        lessons: updatedLessonForState
      };

      const previousItems = [...items];
      setItems(newItems);

      if (courseId) {
        const lessonsToUpdate = updatedLessonForState.map((lesson) => ({
          id: lesson.id,
          position: lesson.order
        }));

        //! To delay execution and control when the promise starts.
        const reorderedLessonsPromise = () =>
          reorderLessons(chapterId, lessonsToUpdate, courseId);

        toast.promise(reorderedLessonsPromise(), {
          loading: "Reordering Lessons...",
          success: (result) => {
            if (result.success) {
              return result.message;
            }

            throw new Error(result.message);
          },
          error: () => {
            // Revert state on error
            setItems(previousItems);
            return "Failed to reorder lessons.";
          }
        });
      }
    }
  };

  const toggleChapterIconButton = (chapterId: string) => {
    setItems(
      items.map((chapter) =>
        chapter.id === chapterId
          ? { ...chapter, isOpen: !chapter.isOpen }
          : chapter
      )
    );
  };

  const sensors = useSensors(
    useSensor(MouseSensor),
    useSensor(PointerSensor),
    useSensor(TouchSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates
    })
  );

  const deleteLesson = (lessonId: string) => {
    setItems((prevItems) =>
      prevItems.map((chapter) => ({
        ...chapter,
        lessons: chapter.lessons.filter((lesson) => lesson.id !== lessonId)
      }))
    );
  };

  const deleteChapter = (chapterId: string) => {
    setItems((prevItems) =>
      prevItems.filter((chapter) => chapter.id !== chapterId)
    );
  };

  return (
    <DndContext
      collisionDetection={rectIntersection}
      onDragEnd={handleDragEnd}
      sensors={sensors}
    >
      <Card>
        <CardHeader className="border-border flex flex-row items-center justify-between border-b">
          <CardTitle>Chapters</CardTitle>
          <NewChapterModal courseId={data.id} />
        </CardHeader>
        <CardContent className="space-y-8">
          <SortableContext strategy={verticalListSortingStrategy} items={items}>
            {items.map((item) => (
              //! Component representing a sortable item
              <SortableItem
                key={item.id}
                id={item.id}
                data={{ type: "chapter" }}
              >
                {/* chapterListener： apply handler etc. onKeyDown and onPointerDown */}
                {(chapterListener) => (
                  <Card>
                    <Collapsible
                      open={item.isOpen}
                      onOpenChange={() => toggleChapterIconButton(item.id)}
                    >
                      <div className="boder-b border-border flex items-center justify-between p-3">
                        <div className="flex items-center gap-2">
                          <Button
                            size={"icon"}
                            variant={"ghost"}
                            className="cursor-grab opacity-60 hover:opacity-100"
                            {...chapterListener}
                          >
                            <GripVertical className="size-4" />
                          </Button>
                          <CollapsibleTrigger asChild>
                            <Button
                              size={"icon"}
                              variant={"ghost"}
                              className="ease-in-ou flex transform items-center transition"
                            >
                              {item.isOpen ? (
                                <ChevronDown className="size-4" />
                              ) : (
                                <ChevronRight className="size-4" />
                              )}
                            </Button>
                          </CollapsibleTrigger>

                          <p className="hover:text-primary cursor-pointer pl-2">
                            {item.title}
                          </p>
                        </div>
                        <DeleteChapter
                          chapterId={item.id}
                          courseId={data.id}
                          onDeleteChapter={deleteChapter}
                        />
                      </div>

                      <CollapsibleContent className="data-[state=opened]:animate-fade-in data-[state=closed]:animate-fade-out">
                        <div className="p-1">
                          <SortableContext
                            items={item.lessons.map((lesson) => lesson.id)}
                            strategy={verticalListSortingStrategy}
                          >
                            {item.lessons.map((lesson) => (
                              <SortableItem
                                key={lesson.id}
                                id={lesson.id}
                                data={{ type: "lesson", chapterId: item.id }}
                              >
                                {/* lessonListener: apply handler etc. onKeyDown and onPointerDown */}
                                {(lessonListener) => (
                                  <div className="hover:bg-accent flex items-center justify-between rounded-sm p-2">
                                    <div className="flex items-center gap-2">
                                      <Button
                                        size={"icon"}
                                        variant={"ghost"}
                                        {...lessonListener}
                                        className="cursor-grab"
                                      >
                                        <GripVertical size={4} />
                                      </Button>
                                      <FileText className="size-4" />
                                      <Link
                                        //? URL: /admin/courses/:courseId/:chapterId/:lessonId
                                        href={`/admin/courses/${data.id}/${item.id}/${lesson.id}`}
                                      >
                                        {lesson.title}
                                      </Link>
                                    </div>
                                    <DeleteLesson
                                      chapterId={item.id}
                                      courseId={data.id}
                                      lessonId={lesson.id}
                                      onDeleteLesson={deleteLesson}
                                    />
                                  </div>
                                )}
                              </SortableItem>
                            ))}
                          </SortableContext>
                          <div className="p-2">
                            <NewLessonModal
                              chapterId={item.id}
                              courseId={data.id}
                            />
                          </div>
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  </Card>
                )}
              </SortableItem>
            ))}
          </SortableContext>
        </CardContent>
      </Card>
    </DndContext>
  );
};

export default CourseStructure;

// Component representing a sortable item
const SortableItem = ({ id, children, className, data }: SortableItemProps) => {
  //! transform and transition are used to move the item during drag and drop operations
  //! attribute and listeners are spread onto the item to make it draggable event like mouse down and touch start.
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: id, data: data });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      className={cn(
        "touch-none",
        className,
        isDragging ? "z-10 opacity-50" : ""
      )}
    >
      {children(listeners)}
    </div>
  );
};
