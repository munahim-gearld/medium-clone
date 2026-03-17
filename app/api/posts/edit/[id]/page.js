"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

export default function EditPostPage() {
  const { id } = useParams();
  const router = useRouter();
  const [form, setForm] = useState({
    title: "",
    description: "",
    content: "",
    image: null,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Fetch existing post
  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await axios.get(`/api/posts/${id}`);
        setForm({
          title: res.data.title,
          description: res.data.description,
          content: res.data.content,
          image: null,
        });
      } catch (err) {
        console.log(err);
        toast.error("Failed to fetch post");
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [id]);

  // Update post
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      let imageUrl = form.image;

      if (form.image instanceof File) {
        const data = new FormData();
        data.append("file", form.image);
        data.append("upload_preset", "ml_default");

        const cloudRes = await axios.post(
          `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`,
          data
        );

        imageUrl = cloudRes.data.secure_url;
      }

      await axios.put(`/api/posts/${id}`, {
        title: form.title,
        description: form.description,
        content: form.content,
        image: imageUrl,
      });

      toast.success("Post updated successfully!");
      router.push("/dashboard");
    } catch (err) {
      console.log(err);
      toast.error("Failed to update post");
    }

    setSaving(false);
  };

  if (loading) return <p>Loading post...</p>;

  return (
    <div className="max-w-3xl mx-auto mt-10 p-6 bg-white rounded shadow-md">
      <h1 className="text-3xl font-bold mb-6">Edit Post</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Title"
          className="w-full border p-2 rounded"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
        <input
          type="text"
          placeholder="Description"
          className="w-full border p-2 rounded"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
        <textarea
          placeholder="Content"
          className="w-full border p-2 rounded h-40"
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
        />
        <input type="file" accept="image/*" onChange={(e) => setForm({ ...form, image: e.target.files[0] })} />
        <button
          type="submit"
          className="bg-black text-white px-4 py-2 rounded"
          disabled={saving}
        >
          {saving ? "Saving..." : "Update Post"}
        </button>
      </form>
    </div>
  );
}