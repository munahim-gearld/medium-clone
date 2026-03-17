import connectDB from "@/lib/mongodb";
import Comment from "@/models/Comment";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../[...nextauth]/route";
import mongoose from "mongoose";

// ====================
// ADD COMMENT
// ====================
export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return new Response(JSON.stringify({ message: "Unauthorized" }), { status: 401 });
    }

    const { postId, content } = await req.json();

    if (!postId || !content || content.trim() === "") {
      return new Response(JSON.stringify({ message: "PostId and content required" }), { status: 400 });
    }

    await connectDB();

    const comment = await Comment.create({
      post: postId,
      author: session.user._id,
      content: content.trim(),
    });

    const populated = await comment.populate("author", "_id name image email");

    const result = {
      _id: populated._id.toString(),
      content: populated.content,
      post: populated.post.toString(),
      author: {
        _id: populated.author._id.toString(),
        name: populated.author.name,
        image: populated.author.image,
      },
      createdAt: populated.createdAt,
    };

    return new Response(JSON.stringify(result), { status: 201 });

  } catch (error) {
    console.log(error);
    return new Response(JSON.stringify({ message: "Server Error" }), { status: 500 });
  }
}


// ====================
// GET COMMENTS
// ====================
export async function GET(req) {

  const { searchParams } = new URL(req.url);
  const postId = searchParams.get("postId");

  await connectDB();

  const comments = await Comment.find({ post: postId })
    .populate("author", "_id name image")
    .sort({ createdAt: -1 });

  const result = comments.map((c) => ({
    _id: c._id.toString(),
    content: c.content,
    post: c.post.toString(),
    author: {
      _id: c.author._id.toString(),
      name: c.author.name,
      image: c.author.image,
    },
    createdAt: c.createdAt,
  }));

  return new Response(JSON.stringify(result), { status: 200 });

}


// ====================
// DELETE COMMENT
// ====================
export async function DELETE(req) {

  const session = await getServerSession(authOptions);

  if (!session) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { commentId } = await req.json();

  await connectDB();

  const comment = await Comment.findById(commentId);

  if (!comment) {
    return new Response("Comment not found", { status: 404 });
  }

  if (comment.author.toString() !== session.user._id.toString()) {
    return new Response("Forbidden", { status: 403 });
  }

  await Comment.findByIdAndDelete(commentId);

  return new Response(JSON.stringify({ message: "Deleted" }), { status: 200 });
}