"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import RichTextEditor from "@/components/RichTextEditor";

export default function CreatePost() {

  const router = useRouter();
  const { data: session } = useSession();

  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);

  // 🤖 AI Description Generator
  // const generateDescription = async () => {

  //   if (!title) {
  //     toast.error("Please enter title first");
  //     return;
  //   }

  //   setAiLoading(true);

  //   try {

  //     const res = await fetch("/api/ai-description", {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //       },
  //       body: JSON.stringify({ title }),
  //     });

  //     const data = await res.json();

  //     if (!res.ok) {
  //       throw new Error("AI generation failed");
  //     }

  //     setDescription(data.description);

  //     toast.success("AI generated description");

  //   } catch (error) {

  //     console.log(error);
  //     toast.error("AI generation failed");

  //   } finally {

  //     setAiLoading(false);

  //   }

  // };


  const handleSubmit = async (e) => {

    e.preventDefault();

    if (!session) {
      toast.error("Please login first");
      return;
    }

    setLoading(true);

    try {

      let imageUrl = "";

      // ☁️ Upload image to Cloudinary
      if (image) {

        const formData = new FormData();
        formData.append("file", image);
        formData.append(
          "upload_preset",
          process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET
        );

        const response = await fetch(
          `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
          {
            method: "POST",
            body: formData,
          }
        );

        const data = await response.json();

        if (!response.ok) {
          console.log(data);
          throw new Error("Cloudinary upload failed");
        }

        imageUrl = data.secure_url;

      }

      // 💾 Save post in database
      const res = await fetch("/api/posts", {

        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          title,
          description,
          content,
          image: imageUrl,
          author: session.user._id || session.user.email,
        }),

      });

      const postData = await res.json();

      if (!res.ok) {

        console.log(postData);
        throw new Error("Post creation failed");

      }

      toast.success("Post created successfully");

      router.push(`/posts/${postData._id}`);

    } catch (error) {

      console.log(error);
      toast.error("Something went wrong");

    } finally {

      setLoading(false);

    }

  };


  return (

    <div className="max-w-3xl mx-auto mt-10 p-6 bg-white rounded shadow">

      <h1 className="text-3xl font-bold mb-6">Create Post</h1>

      <form onSubmit={handleSubmit} className="space-y-4">

        {/* TITLE */}

        <input
          type="text"
          placeholder="Title"
          className="w-full border p-2 rounded"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        {/* DESCRIPTION */}

       <div className="relative">

  <input
    type="text"
    placeholder="Description"
    className="w-full border p-2 pr-36 rounded"
    value={description}
    onChange={(e) => setDescription(e.target.value)}
    required
  />

  {/* AI BUTTON */}

  {/* <button
    type="button"
    onClick={generateDescription}
    disabled={aiLoading}
    className="absolute right-1 top-1 bottom-1 bg-black text-white px-3 rounded text-sm hover:bg-gray-800"
  >
    {aiLoading ? "Generating..." : "Enhance with AI"}
  </button> */}

</div>

        {/* CONTENT EDITOR */}

        <RichTextEditor
          content={content}
          title={title}
          onChange={(value) => setContent(value)}
        />

        {/* IMAGE */}

        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImage(e.target.files[0])}
        />

        {/* SUBMIT */}

        <button
          type="submit"
          className="bg-black text-white px-4 py-2 rounded"
          disabled={loading}
        >
          {loading ? "Creating..." : "Create Post"}
        </button>

      </form>

    </div>

  );

}