"use client";
import { useCallback, useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";
import { type FileRejection } from "react-dropzone";
import { Card, CardContent } from "../ui/card";
import { cn } from "@/lib/utils";
import {
  RenderState,
  RenderErrorState,
  RenderUploadedState,
  RenderUploadingState
} from "./RenderState";
import { toast } from "sonner";
import { v4 as uuidv4 } from "uuid";
import { useConstructUrl } from "@/hooks/use-construct-url";

interface UploaderState {
  id: string | null;
  file: File | null;
  uploading: boolean;
  progress: number;
  key?: string;
  isDeleting: boolean;
  error: boolean;
  objectUrl?: string;
  fileType: "image" | "video";
}

interface UploaderProps {
  value?: string;
  onChange?: (value: string) => void;
  fileTypeAccepted: "image" | "video";
}

const Uploader = ({ value, onChange, fileTypeAccepted }: UploaderProps) => {
  const fileUrl = useConstructUrl(value || "");
  const [fileState, setFileState] = useState<UploaderState>({
    error: false,
    file: null,
    fileType: fileTypeAccepted,
    id: null,
    isDeleting: false,
    progress: 0,
    uploading: false,
    key: value,
    objectUrl: value ? fileUrl : undefined
  });

  useEffect(() => {
    if (!value) {
      if (fileState.objectUrl && !fileState.objectUrl.startsWith("http")) {
        URL.revokeObjectURL(fileState.objectUrl);
      }

      setFileState({
        error: false,
        file: null,
        fileType: fileTypeAccepted,
        id: null,
        isDeleting: false,
        progress: 0,
        uploading: false,
        key: "",
        objectUrl: undefined
      });
    } else {
      setFileState((prev) => ({
        ...prev,
        key: value,
        objectUrl: fileUrl
      }));
    }
  }, [value, fileTypeAccepted]);

  const uploadFile = useCallback(
    async (file: File) => {
      setFileState((prev) => ({
        ...prev,
        uploading: true,
        progress: 0
      }));

      try {
        //! 1. Get presigned URL
        const presignedResponse = await fetch("/api/s3/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fileName: file.name,
            contentType: file.type,
            size: file.size,
            isImage: fileTypeAccepted === "image" ? true : false
          })
        });

        if (!presignedResponse.ok) {
          toast.error("Failed to get presigned URL");
          setFileState((prev) => ({
            ...prev,
            uploading: false,
            progress: 0,
            error: true,
            objectUrl: undefined
          }));

          return;
        }

        const { presignedUrl, key: presignedUrlKey } =
          await presignedResponse.json();

        await new Promise<void>((resolve, reject) => {
          const xhr = new XMLHttpRequest();

          //! handling the file
          xhr.upload.onprogress = (event) => {
            if (event.lengthComputable) {
              const percentageCompleted = (event.loaded / event.total) * 100; //! current upload file megabyte  divide by total file upload megabyte and times with 100 to convert percentage
              setFileState((prev) => ({
                ...prev,
                progress: Math.round(percentageCompleted)
              }));
            }
          };

          //! handle successful uploaded
          xhr.onload = () => {
            if (xhr.status === 200 || xhr.status === 204) {
              setFileState((prev) => ({
                ...prev,
                progress: 100,
                uploading: false,
                key: presignedUrlKey
              }));

              onChange?.(presignedUrlKey);
              toast.success("File uploaded successfully");

              resolve();
            } else {
              reject(new Error("File Upload Failed"));
            }
          };

          //! Error handling
          xhr.onerror = () => {
            reject(new Error("Uplaod Failed"));
          };

          xhr.open("PUT", presignedUrl); //* "PUT" request by using presigned URL
          xhr.setRequestHeader("Content-Type", file.type); //* set the request header file type
          xhr.send(file); //* send the file to the server
        });
      } catch {
        toast.error("Something went wrong");
        setFileState((prev) => ({
          ...prev,
          progress: 0,
          error: true,
          uploading: false,
          objectUrl: undefined
        }));
      }
    },
    [fileTypeAccepted, onChange]
  );

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length === 0) return;
      const file = acceptedFiles[0];

      // Tell browser i no need to allocate RAM memory anymore to preview image
      setFileState((prev) => {
        if (prev.objectUrl && !prev.objectUrl.startsWith("http")) {
          URL.revokeObjectURL(prev.objectUrl);
        }

        return {
          ...prev,
          file,
          uploading: false,
          progress: 0,
          objectUrl: URL.createObjectURL(file),
          error: false,
          id: uuidv4(),
          fileType: fileTypeAccepted,
          isDeleting: false
        };
      });

      uploadFile(file);
    },
    [fileState, uploadFile, fileTypeAccepted]
  );

  //! Remove File
  const handleRemoveFile = async () => {
    if (fileState.isDeleting || !fileState.objectUrl) return;

    try {
      setFileState((prev) => ({
        ...prev,
        isDeleting: true
      }));

      console.log("remove file key: ", fileState.key);

      const response = await fetch("/api/s3/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: fileState.key
        })
      });

      if (!response.ok) {
        toast.error("Failed to remove file from storage!");
        setFileState((prev) => ({
          ...prev,
          isDeleting: true,
          error: true
        }));

        return;
      }

      if (fileState.objectUrl && !fileState.objectUrl?.startsWith("http")) {
        URL.revokeObjectURL(fileState.objectUrl as string);
      }

      onChange?.("");

      setFileState({
        error: false,
        file: null,
        fileType: fileTypeAccepted,
        id: null,
        isDeleting: false,
        progress: 0,
        uploading: false,
        key: "",
        objectUrl: undefined
      });

      toast.success("File removed successfully");
    } catch {
      toast.error("Error removing file. Please try again");

      setFileState((prev) => ({
        ...prev,
        error: true,
        isDeleting: true
      }));
    }
  };

  //? file validation
  const rejectedFiles = (fileRejection: FileRejection[]) => {
    if (fileRejection.length) {
      const invalidFileType = fileRejection.find(
        (rejection) => rejection.errors[0].code === "file-invalid-type"
      );

      const tooManyFiles = fileRejection.find(
        (rejection) => rejection.errors[0].code === "too-many-files"
      );

      const fileSizeToBig = fileRejection.find(
        (rejection) => rejection.errors[0].code === "file-too-large"
      );

      if (invalidFileType) {
        toast.error("Only accept JPG, JPEG, PNG file!");
      }

      if (fileSizeToBig) {
        toast.error("File size exceed the limit of 5mb!");
      }

      if (tooManyFiles) {
        toast.error(
          "Too many files selected, maximum file accepted is 1 file!"
        );
      }
    }
  };

  const renderContent = () => {
    if (fileState.uploading) {
      return (
        <RenderUploadingState
          progress={fileState.progress}
          file={fileState.file as File}
        />
      );
    }

    if (fileState.error) {
      return <RenderErrorState />;
    }

    if (fileState.objectUrl) {
      return (
        <RenderUploadedState
          previewUrl={fileState.objectUrl}
          isDeleting={fileState.isDeleting}
          handleRemoveFile={handleRemoveFile}
          fileType={fileState.fileType}
        />
      );
    }

    return <RenderState isDragActive={isDragActive} />;
  };

  useEffect(() => {
    const objectUrl = fileState.objectUrl;
    return () => {
      if (objectUrl && !objectUrl?.startsWith("http")) {
        URL.revokeObjectURL(objectUrl as string);
      }
    };
  }, [fileState.objectUrl]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept:
      fileTypeAccepted === "video" ? { "video/*": [] } : { "image/*": [] },
    maxFiles: 1,
    multiple: false,
    maxSize:
      fileTypeAccepted === "image" ? 5 * 1024 * 1024 : 5000 * 1024 * 1024, // 5mb for image and 5 GB for video file
    onDropRejected: rejectedFiles,
    disabled: fileState.uploading
  });

  return (
    <Card
      {...getRootProps()}
      className={cn(
        "relative h-64 w-full border-2 border-dashed transition-colors duration-200 ease-in-out",
        isDragActive
          ? "border-primary bg-primary/10 border-solid"
          : "border-border hover:border-primary"
      )}
    >
      <CardContent className="flex h-full w-full cursor-pointer items-center justify-center">
        <input {...getInputProps()} />
        {renderContent()}
      </CardContent>
    </Card>
  );
};

export default Uploader;
