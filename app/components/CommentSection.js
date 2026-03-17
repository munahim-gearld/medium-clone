"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

export default function CommentSection({ postId }) {
  const { data: session, status } = useSession();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");

  // Fetch comments
  const fetchComments = async () => {
    try {
      const res = await fetch(`/api/comments?postId=${postId}`);
      console.log("Fetch Response:", res); // Log response
      if (!res.ok) throw new Error("Fetch failed");
      const data = await res.json();
      console.log("Fetched Comments Data:", data); // Log fetched comments
      setComments(data);
    } catch (err) {
      console.log("Fetch comments error:", err);
      toast.error("Could not load comments");
    }
  };

  useEffect(() => {
    if (postId)
      console.log("Fetching comments for postId:", postId);
     fetchComments();
  }, [postId]);

  // Add comment
  const handleComment = async (e) => {
    e.preventDefault();
    if (!session) return toast.error("Login first");
    if (!newComment.trim()) return toast.error("Empty comment not allowed");

    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, content: newComment.trim() }),
      });

      if (res.ok) {
        setNewComment("");
        fetchComments();
        toast.success("Comment added!");
      }
    } catch (err) {
      console.log("Add comment error:", err);
      toast.error("Failed to add comment");
    }
  };

  // Delete comment
  const handleDelete = async (commentId) => {
    try {
      const res = await fetch("/api/comments", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ commentId }),
      });
      if (res.ok) {
        toast.success("Comment deleted!");
        fetchComments();
      }
    } catch (err) {
      console.log("Delete comment error:", err);
      toast.error("Failed to delete comment");
    }
  };

  if (status === "loading") return <p>Loading comments...</p>;

  return (
    <div className="mt-8 border-t pt-4">
      <h2 className="text-xl font-bold mb-4">Comments</h2>

      {/* Comment Form */}
      <form onSubmit={handleComment} className="mb-6">
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Write your comment..."
          className="w-full border p-2 rounded mb-2"
          rows={3}
        />
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Comment
        </motion.button>
      </form>

      {/* Comments List */}
      {comments.length === 0 && <p className="text-gray-500">No comments yet</p>}

      {comments.map((c) => {
const sessionId = session?.user?._id?.toString();
const authorId = c.author?._id?.toString();

        // const sessionId = session?.user?._id?.toString();
  // const authorId = c.author?._id?.toString();

  // Log IDs for debugging
  // console.log("Session ID:", sessionId);
  // console.log("Comment Author ID:", authorId);
  // console.log("Comment Author:", c.author); 
  // console.log("Rendering comment:", c);

//   console.log("Session ID:", session?.user?._id);
// console.log("Author ID:", c.author?._id);


// console.log("SESSION USER:", session?.user);
// console.log("SESSION ID:", session?.user?._id);
// console.log("AUTHOR ID:", c.author?._id);

console.log("sessionId:", sessionId);
console.log("authorId:", authorId);
console.log("equal:", sessionId === authorId);

        return (
          <div
            key={c._id}
            className="border-b py-3 flex justify-between items-start"
          >
            <div>
              <p className="font-semibold">{c.author?.name || "Unknown"}</p>
              <p className="text-gray-700">{c.content}</p>
            </div>

            {/* DELETE BUTTON */}
            {sessionId  === authorId && (
              <button
                onClick={() => handleDelete(c._id)}
                className="text-red-600 hover:text-red-800 text-sm"
                // style={{ border: "1px solid red", backgroundColor: "yellow" }} // Temporary style
              >
                Delete
              </button>
             )} 
          </div>
        );
      })}
    </div>
  );
}