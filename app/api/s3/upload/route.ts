import { NextResponse } from "next/server";
import { z } from "zod";
import { env } from "@/lib/env";
import { v4 as uuidv4 } from "uuid";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { S3 } from "@/lib/s3-bucket/S3Client";
import arcjet, { detectBot, fixedWindow } from "@/lib/arcjet/arcjet";
import { auth } from "@/lib/better-auth/auth";
import { headers } from "next/headers";
import { requireAdmin } from "@/app/data/admin/require-admin";

export const fileUploadSchema = z.object({
  fileName: z.string().min(1, { message: "Filename is required!" }),
  contentType: z.string().min(1, { message: "Content type is required" }),
  size: z.number().min(1, { message: "File size is required!" }),
  isImage: z.boolean()
});

const aj = arcjet.withRule(
  detectBot({
    mode: "LIVE",
    allow: [],
  })
).withRule(
  fixedWindow({
    mode: "LIVE",
    window: "1m",
    max: 5,
  })
)

export async function POST(request: Request) {
  const session = await requireAdmin();
  try {

    const decision = await aj.protect(request, {
      fingerprint: session?.user.id as string,
    });

    if(decision.isDenied()){
      return NextResponse.json(
        { error: "Multiple Request Detected, please try again in a couple seconds." },
        { status: 429 }
      )
    }

    const body = await request.json();

    // file validation
    const validation = fileUploadSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid Request Body" },
        { status: 400 }
      );
    }

    const { contentType, fileName, size } = validation.data;
    const uniqueKey = `${uuidv4()}-${fileName}`;

    const command = new PutObjectCommand({
      Bucket: env.NEXT_PUBLIC_S3_BUCKET_NAME_IMAGES,
      ContentType: contentType,
      ContentLength: size,
      Key: uniqueKey
    });

    const presignedUrl = await getSignedUrl(S3, command, {
      expiresIn: 360 // URL expires in 6 minutes
    });

    const response = {
      presignedUrl,
      key: uniqueKey
    };

    return NextResponse.json(response);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to generate presigned URL" },
      { status: 500 }
    );
  }
}
