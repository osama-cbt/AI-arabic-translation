import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const files = formData.getAll("files") as File[];

    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: "No files uploaded" },
        { status: 400 }
      );
    }

    // Basic validation
    const validTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain"
    ];

    const invalidFiles = files.filter(f => !validTypes.includes(f.type) && !f.name.endsWith('.docx') && !f.name.endsWith('.pdf') && !f.name.endsWith('.txt'));

    if (invalidFiles.length > 0) {
      return NextResponse.json(
        { error: "Invalid file type(s) uploaded", invalidFiles: invalidFiles.map(f => f.name) },
        { status: 400 }
      );
    }

    // In this phase, we mock the upload and processing initialization.
    // Normally, this would save to cloud storage (S3) and trigger a job.
    
    return NextResponse.json({
      message: "Files uploaded successfully",
      jobId: `job_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      fileCount: files.length
    }, { status: 200 });

  } catch (error) {
    console.error("Upload Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
