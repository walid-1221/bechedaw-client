import { NextResponse } from "next/server";

// Server-side ImgBB upload proxy.
// The ImgBB API key (IMGBB_API_KEY) stays on the server — it is never
// exposed to the browser. The register form POSTs the selected image
// file here and receives back { url } to store on the Better Auth user.
const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10 MB

export async function POST(request) {
  const apiKey = process.env.IMGBB_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        success: false,
        message:
          "IMGBB_API_KEY is not configured on the server. Add it to client/.env.local (see .env.example).",
      },
      { status: 500 }
    );
  }

  let file;
  try {
    const formData = await request.formData();
    file = formData.get("image");
  } catch {
    return NextResponse.json(
      { success: false, message: "Expected a multipart form with an 'image' file." },
      { status: 400 }
    );
  }

  if (!file || typeof file === "string") {
    return NextResponse.json(
      { success: false, message: "No image file was provided." },
      { status: 400 }
    );
  }
  if (!file.type?.startsWith("image/")) {
    return NextResponse.json(
      { success: false, message: "Please choose an image file." },
      { status: 400 }
    );
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return NextResponse.json(
      { success: false, message: "Image must be 10 MB or smaller." },
      { status: 400 }
    );
  }

  const imgbbFormData = new FormData();
  imgbbFormData.append(
    "image",
    new Blob([await file.arrayBuffer()], { type: file.type }),
    file.name || "profile-image"
  );

  let data;
  try {
    const response = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
      method: "POST",
      body: imgbbFormData,
    });
    data = await response.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Could not reach ImgBB. Please try again." },
      { status: 502 }
    );
  }

  const url = data?.data?.url;
  if (!data?.success || !url) {
    return NextResponse.json(
      {
        success: false,
        message: data?.error?.message || "ImgBB upload failed.",
      },
      { status: 502 }
    );
  }

  return NextResponse.json({ success: true, url });
}
