import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const files = formData.getAll("files") as File[];

    if (!files || files.length === 0) {
      return NextResponse.json({ error: "No files uploaded" }, { status: 400 });
    }

    // Validate file types
    const validTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/msword",
      "image/png",
      "image/jpeg",
    ];

    for (const file of files) {
      if (!validTypes.includes(file.type)) {
        return NextResponse.json(
          { error: `Invalid file type: ${file.name}` },
          { status: 400 },
        );
      }

      if (file.size > 50 * 1024 * 1024) {
        return NextResponse.json(
          { error: `File too large: ${file.name} (max 50MB)` },
          { status: 400 },
        );
      }
    }

    // TODO: Implement actual file processing
    // For now, return a mock response
    const comparisonId = crypto.randomUUID();

    return NextResponse.json({
      message: `Successfully uploaded ${files.length} file(s)`,
      comparisonId,
      uploadedFiles: files.map((file) => ({
        fileId: crypto.randomUUID(),
        fileName: file.name,
        size: file.size,
        status: "uploaded",
      })),
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Failed to process upload" },
      { status: 500 },
    );
  }
}
