import connectDB from "@/lib/mongodb";
import Comment from "@/models/Comment";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]/route";

// ====================
// ADD COMMENT
// ====================
export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session) return new Response("Unauthorized", { status: 401 });

  const { postId, content } = await req.json();
  if (!content) return new Response("Content is required", { status: 400 });

  await connectDB();

  const comment = await Comment.create({
    post: postId,
    author: session.user._id,
    content,
  });

  const populatedComment = await comment.populate("author", "_id name image email");

  return new Response(JSON.stringify(populatedComment), { status: 201 });
}


// ====================
// GET COMMENTS
// ====================
export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const postId = searchParams.get("postId");

  await connectDB();

  const comments = await Comment.find({ post: postId })
    // .populate("author", "_id name image")
    .populate("author", "_id name image email")
    .sort({ createdAt: -1 });

  return new Response(JSON.stringify(comments), { status: 200 });
}


// ====================
// DELETE COMMENT
// ====================
export async function DELETE(req) {

  const session = await getServerSession(authOptions);
  if (!session) return new Response("Unauthorized", { status: 401 });

  const { commentId } = await req.json();

  await connectDB();

  const comment = await Comment.findById(commentId);

  if (!comment) {
    return new Response("Comment not found", { status: 404 });
  }

  // only author can delete
  if (comment.author.toString() !== session.user._id) {
    return new Response("Forbidden", { status: 403 });
  }

  await Comment.findByIdAndDelete(commentId);

  return new Response(JSON.stringify({ message: "Comment deleted" }), {
    status: 200,
  });
}