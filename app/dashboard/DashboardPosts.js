"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Link from "next/link";

export default function DashboardPosts({ posts: initialPosts }) {
  const [posts, setPosts] = useState(initialPosts);
  const router = useRouter();

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this post?")) return;

    try {
      const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
      if (res.ok) {
        setPosts(posts.filter((p) => p._id !== id));
        toast.success("Post deleted successfully");
      } else {
        toast.error("Failed to delete post");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error deleting post");
    }
  };

  return (
    <>
      {posts.length === 0 && (
        <p className="text-gray-600">You have not created any posts yet.</p>
      )}

      <div className="space-y-4">
        {/* {posts.map((post) => (
          <div key={post._id} className="border p-4 rounded shadow-sm">
            <h2 className="text-xl font-bold">{post.title}</h2>
            <p className="text-gray-500 mb-2">{post.description}</p>
            <div className="flex gap-2">
              <button
                className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition"
                onClick={() => router.push(`/posts/edit/${post._id}`)}
              >
                Edit
              </button>
              <button
                className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 transition"
                onClick={() => handleDelete(post._id)}
              >
                Delete
              </button>
            </div>
          </div> */}
          {posts.map((post) => (
  <div key={post._id} className="border p-4 rounded mb-4">
    <Link href={`/posts/${post._id}`} className="font-bold text-xl hover:underline">
      {post.title}
    </Link>
    <p>{post.description}</p>
    <div className="flex space-x-2 mt-2">
      <Link href={`/posts/edit/${post._id}`} className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition">
        Edit
      </Link>
      <button
        onClick={() => handleDelete(post._id)}
        className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 transition"
      >
        Delete
      </button>
    </div>
  </div>
        ))}
      </div>
    </>
  );
}