import connectDB from "@/lib/mongodb";
import Post from "@/models/Post";

export async function GET(req, { params }) {
  await connectDB();
  const { userId } = await params;

  try {
    const posts = await Post.find({ author: userId }).sort({ createdAt: -1 });
    return new Response(JSON.stringify(posts), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: "Failed to fetch posts" }), { status: 500 });
  }
}