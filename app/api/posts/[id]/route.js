import connectDB from "@/lib/mongodb";
import Post from "@/models/Post";

// GET single post
export async function GET(req, { params }) {
  await connectDB();

  // Unwrap params (Next.js 14+)
  const { id } = await params;

  try {
    const post = await Post.findById(id).populate("author", "name email image");
    if (!post) return new Response("Post not found", { status: 404 });

    return new Response(JSON.stringify(post), { status: 200 });
  } catch (err) {
    console.log(err);
    return new Response(JSON.stringify({ error: "Failed to fetch post" }), { status: 500 });
  }
}

// PUT (update) post
export async function PUT(req, { params }) {
  await connectDB();
  const { id } = await params;
  const data = await req.json();

  try {
    const updatedPost = await Post.findByIdAndUpdate(id, data, { new: true });
    return new Response(JSON.stringify(updatedPost), { status: 200 });
  } catch (err) {
    console.log(err);
    return new Response(JSON.stringify({ error: "Failed to update post" }), { status: 500 });
  }
}

// DELETE post
export async function DELETE(req, { params }) {
  await connectDB();
  const { id } = await params;

  try {
    await Post.findByIdAndDelete(id);
    return new Response(JSON.stringify({ message: "Post deleted" }), { status: 200 });
  } catch (err) {
    console.log(err);
    return new Response(JSON.stringify({ error: "Failed to delete post" }), { status: 500 });
  }
}