// import { v2 as cloudinary } from "cloudinary";

// cloudinary.config({
//   cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
//   api_key: process.env.CLOUDINARY_API_KEY,
//   api_secret: process.env.CLOUDINARY_API_SECRET,
// });

// export async function POST(req) {
//   try {
//     const data = await req.formData();
//     const file = data.get("file");

//     if (!file) {
//       return new Response(JSON.stringify({ error: "No file provided" }), { status: 400 });
//     }

//     const buffer = Buffer.from(await file.arrayBuffer());

//     const result = await new Promise((resolve, reject) => {
//       const stream = cloudinary.uploader.upload_stream({ resource_type: "image" }, (error, result) => {
//         if (error) reject(error);
//         else resolve(result);
//       });
//       stream.end(buffer);
//     });

//     return new Response(JSON.stringify({ url: result.secure_url }), { status: 200 });
//   } catch (err) {
//     console.error(err);
//     return new Response(JSON.stringify({ error: "Upload failed" }), { status: 500 });
//   }
// }
import { NextResponse } from "next/server";
import cloudinary from "@/lib/cloudinary";

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream({ resource_type: "image" }, (error, result) => {
          if (error) reject(error);
          else resolve(result);
        })
        .end(buffer);
    });

    return NextResponse.json({ url: result.secure_url });

  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}