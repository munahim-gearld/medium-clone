"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import RichTextEditor from "@/components/RichTextEditor";

export default function EditPost() {
  const router = useRouter();
  const { id: postId } = useParams();
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState("");

  useEffect(() => {
    if (status === "authenticated") {
      fetch(`/api/posts/${postId}`)
        .then((res) => res.json())
        .then((data) => {
          setTitle(data.title);
          setDescription(data.description);
          setContent(data.content);
          setImage(data.image);
        })
        .catch(() => toast.error("Failed to load post"))
        .finally(() => setLoading(false));
    } else if (status === "unauthenticated") router.push("/login");
  }, [status, postId]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await fetch(`/api/posts/${postId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, content, image }),
      });
      toast.success("Post updated!");
      router.push("/dashboard");
    } catch {
      toast.error("Failed to update post");
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      setImage(data.url);
      toast.success("Image uploaded");
    } catch {
      toast.error("Upload failed");
    }
  };

  if (loading || status === "loading") return <p className="mt-20 text-center">Loading...</p>;

  return (
    <div className="max-w-2xl mx-auto mt-10 p-6 bg-white rounded shadow">
      <h1 className="text-2xl font-bold mb-4">Edit Post</h1>
      <form onSubmit={handleUpdate} className="space-y-4">
        <input
          type="text"
          className="w-full border p-2 rounded"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <input
  type="text"
  placeholder="Description"
  className="w-full border p-2 rounded"
  value={description}
  onChange={(e) => setDescription(e.target.value)}
/>

        <RichTextEditor content={content} onChange={setContent} />

        {/* <textarea
          className="w-full border p-2 rounded h-40"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
        /> */}

        <input type="file" accept="image/*" onChange={handleImageUpload} />
        {image && <img src={image} className="w-48 mt-2 rounded" />}

        <button
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          type="submit"
        >
          Update Post
        </button>
      </form>
    </div>
  );
}