import { cn } from "@/lib/utils";
import { CloudUploadIcon, ImageIcon, Loader2, XIcon } from "lucide-react";
import { Button } from "../ui/button";
import Image from "next/image";

export const RenderState = ({ isDragActive }: { isDragActive: boolean }) => {
  return (
    <div className="text-center">
      <div className="bg-muted-foreground/10 mx-auto flex size-12 items-center justify-center rounded-full">
        <CloudUploadIcon
          className={cn(
            "text-muted-foreground size-6",
            isDragActive && "text-primary"
          )}
        />
      </div>
      <p className="text-foreground text-base font-semibold">
        Drop your file here
        <span className="text-primary font-bold">click to upload</span>
      </p>
      <Button className="mt-4" type="button">
        Select File
      </Button>
    </div>
  );
};

export const RenderErrorState = () => {
  return (
    <div className="text-center">
      <div className="bg-destructive/30 mx-auto flex size-12 items-center justify-center rounded-full">
        <ImageIcon className="text-destructive size-6" />
      </div>
      <p className="text-base font-semibold">Upload Failed</p>
      <p className="text-muted-foreground mt-1 text-xs">Something went wrong</p>
      <Button type="button" className="mt-4">
        Retry File Selection
      </Button>
    </div>
  );
};

export const RenderUploadedState = ({
  previewUrl,
  isDeleting,
  fileType,
  handleRemoveFile
}: {
  previewUrl: string;
  isDeleting: boolean;
  fileType: "image" | "video";
  handleRemoveFile: () => Promise<void>;
}) => {
  return (
    <div className="feiyo relative flex h-full w-full items-center justify-center">
      {fileType === "image" ? (
        <Image
          src={previewUrl}
          alt="Uplaoded File"
          fill
          className="object-contain p-2"
        />
      ) : (
        <video src={previewUrl} controls className="h-full w-full rounded-md" />
      )}
      <Button
        type="button"
        variant={"destructive"}
        size={"icon"}
        className={cn(
          "pointer-events-auto absolute top-4 right-4 cursor-pointer",
          isDeleting && "pointer-events-none opacity-50"
        )}
        onClick={(e) => {
          e.stopPropagation(); // 🛑 stop bubbling
          handleRemoveFile();
        }}
        disabled={isDeleting}
      >
        {isDeleting ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <XIcon className="size-4" />
        )}
      </Button>
    </div>
  );
};

// export const RenderUploadingState = ({
//   progress,
//   file
// }: {
//   progress: number;
//   file: File;
// }) => {
//   return (
//     <div className="flex flex-col items-center justify-center text-center">
//       <p>{progress} %</p>
//       <p className="text-foreground mt-2 text-sm font-medium">Uplaoding....</p>
//       <p className="text-muted-foreground mt-1 max-w-xs truncate text-xs">
//         {file.name}
//       </p>
//     </div>
//   );
// };

export const RenderUploadingState = ({
  progress,
  file
}: {
  progress: number;
  file: File;
}) => {
  const radius = 50;
  const stroke = 6;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;

  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center text-center">
      {/* Circle Progress */}
      <div className="relative">
        <svg height={radius * 2} width={radius * 2}>
          {/* Background circle */}
          <circle
            stroke="currentColor"
            className="text-gray-200"
            fill="transparent"
            strokeWidth={stroke}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />

          {/* Progress circle */}
          <circle
            stroke="currentColor"
            className="text-primary transition-all duration-300 ease-out -rotate-90 origin-center"
            fill="transparent"
            strokeWidth={stroke}
            strokeDasharray={circumference + " " + circumference}
            style={{ strokeDashoffset }}
            strokeLinecap="round"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
        </svg>

        {/* Center Text */}
        <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold">
          {progress}%
        </div>
      </div>

      {/* Text */}
      <p className="text-foreground mt-4 text-sm font-medium">Uploading...</p>

      <p className="text-muted-foreground mt-1 max-w-xs truncate text-xs">
        {file.name}
      </p>
    </div>
  );
};
