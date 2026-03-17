// "use client";

import connectDB from "@/lib/mongodb";
import Post from "@/models/Post";
import CommentSection from "@/components/CommentSection";
import PostWrapper from "../../components/PostWrapper";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github.css"; // Code block styling

export default async function PostPage(props) {
  const params = await props.params; // ✅ await the promise
  const id = params.id;

  await connectDB();

  const post = await Post.findById(id).populate("author", "_id name image");

  if (!post) {
    return <p className="text-center mt-20">Post not found</p>;
  }

  const authorName = post.author?.name || "Unknown Author";
  const authorImage = post.author?.image;

  return (
    <PostWrapper>
      <h1 className="text-3xl font-bold mb-4">{post.title}</h1>

      <p className="text-gray-500 mb-4">
        By{" "}
        <a
          href={`/profile/${post.author._id}`}
          className="text-blue-600 hover:underline"
        >
          {authorName}
        </a>{" "}
        | {new Date(post.createdAt).toLocaleDateString()}
      </p>

      {authorImage && (
        <img
          src={authorImage}
          alt={authorName}
          className="w-12 h-12 rounded-full mb-4"
        />
      )}

      {post.image && (
        <img
          src={post.image}
          alt={post.title}
          className="w-full mb-4 rounded"
        />
      )}

      {/* === Markdown Content === */}
      <div className="prose prose-lg max-w-none mb-8">
        <ReactMarkdown
          children={post.content}
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeHighlight]}
        />
      </div>

      {/* Comments Section */}
      <CommentSection postId={post._id.toString()} />
    </PostWrapper>
  );
}