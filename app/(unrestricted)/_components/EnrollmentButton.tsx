"use client";

import { Button } from "@/components/ui/button";
import { useTransition } from "react";
import { tryCatch } from "@/hooks/try-catch";
import { enrollInCourseAction } from "../courses/[slug]/actions";
import { toast } from "sonner";
import { Loader } from "lucide-react";

const EnrollmentButton = ({ courseId } : { courseId: string }) => {
    const [pending, startTransition] = useTransition();
    
    // 2. Define a submit handler.
    const onSubmit = async () => {
        startTransition(async () => {
        const { data: result, error } = await tryCatch(enrollInCourseAction(courseId));
        
        if (error) {
            toast.error("An unexpected error occured. Please try again.");
        }

        if (result?.status === "success") {
            toast.success(result.message);
        } else if (result?.status === "error") {
            toast.error(result.message);
        }
        });
    };

  return (
    <Button className="w-full" onClick={onSubmit} disabled={pending}>{pending ? (
        <>
            <Loader className="size-4 animate-spin" />
            Loading...
        </>
    ): (
        "Enroll Now!"
    )}</Button>
  )
}

export default EnrollmentButton