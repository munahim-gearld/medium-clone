"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";

export default function CommentSection({ postId }) {
  const { data: session } = useSession();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");

  // Fetch comments
  const fetchComments = async () => {
    try {
      const res = await fetch(`/api/auth/comments?postId=${postId}`);
      if (!res.ok) throw new Error("Failed to fetch comments");
      const data = await res.json();
      setComments(data);
    } catch (err) {
      console.log(err);
      toast.error("Error loading comments");
    }
  };

  useEffect(() => {
    if (postId) fetchComments();
  }, [postId]);

  const handleComment = async (e) => {
    e.preventDefault();
    if (!session) {
      toast.error("Login first to comment");
      return;
    }
    if (!newComment.trim()) return;

    try {
      const res = await fetch("/api/auth/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId: postId, content: newComment }),
      });

      if (!res.ok) throw new Error("Failed to post comment");

      const addedComment = await res.json();
      setComments([addedComment, ...comments]); // Add new comment on top
      setNewComment("");
      toast.success("Comment added!");
    } catch (err) {
      console.log(err);
      toast.error("Error posting comment");
    }
  };

  return (
    <div className="mt-6 border-t pt-4">
      <h2 className="font-bold mb-2">Comments</h2>

      <form onSubmit={handleComment} className="flex mb-4">
        <input
          type="text"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Write a comment..."
          className="flex-1 border p-2 rounded mr-2"
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Comment
        </button>
      </form>

      {comments.length === 0 && <p>No comments yet</p>}

      {comments.map((c) => (
        <div key={c._id} className="border-b py-2">
          <p className="font-semibold">{c.author?.name || "Unknown"}</p>
          <p>{c.content}</p>
        </div>
      ))}
    </div>
  );
}