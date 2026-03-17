"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import toast from "react-hot-toast";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline"; // underline extension
import CodeBlock from "@tiptap/extension-code-block"; // code block extension
import { useState } from "react";

export default function RichTextEditor({ content, onChange, title }) {
  const [aiLoading, setAiLoading] = useState(false);
  const editor = useEditor({
    extensions: [
  StarterKit.configure({
    bulletList: { keepMarks: true, keepAttributes: false },
    orderedList: { keepMarks: true, keepAttributes: false },
  }),
  Underline,
  CodeBlock,
],
    content: content,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  // 🚀 AI Content Generator Function
  const handleAIContent = async () => {
    console.log("Button Clicked! Title is:", title); // Debug line 1
    if (!title) {
      toast.error("Please enter a title first!");
      return;
    }

    setAiLoading(true);
    try {
      const res = await fetch("/api/ai-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });

      console.log("API Response Status:", res.status); // Debug line 2

      const data = await res.json();
      console.log("AI Data Received:", data); // Debug line 3

      if (!res.ok) throw new Error("AI generation failed");

      if (data.content) {
        // AI ka content editor ke cursor position par set karna
        editor.commands.setContent(data.content);
        toast.success("AI Content Generated!");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to generate content");
    } finally {
      setAiLoading(false);
    }
  };

  if (!editor) return null;

  return (
    <div className="border rounded p-3 bg-white">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-2 mb-3 border-b pb-2">

        {/* Bold */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`px-3 py-1 rounded border ${
            editor.isActive("bold") ? "bg-black text-white" : "bg-gray-100"
          }`}
        >
          Bold
        </button>

        {/* Italic */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`px-3 py-1 rounded border ${
            editor.isActive("italic") ? "bg-black text-white" : "bg-gray-100"
          }`}
        >
          Italic
        </button>

        {/* Underline */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={`px-3 py-1 rounded border ${
            editor.isActive("underline") ? "bg-black text-white" : "bg-gray-100"
          }`}
        >
          Underline
        </button>

        {/* H1 */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          className={`px-3 py-1 rounded border ${
            editor.isActive("heading", { level: 1 }) ? "bg-black text-white" : "bg-gray-100"
          }`}
        >
          H1
        </button>

        {/* H2 */}
        {/* <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={`px-3 py-1 rounded border ${
            editor.isActive("heading", { level: 2 }) ? "bg-black text-white" : "bg-gray-100"
          }`}
        >
          H2
        </button> */}

        {/* Bullet List */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`px-3 py-1 rounded border ${
            editor.isActive("bulletList") ? "bg-black text-white" : "bg-gray-100"
          }`}
        >
          Bullet
        </button>

        {/* Numbered List */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`px-3 py-1 rounded border ${
            editor.isActive("orderedList") ? "bg-black text-white" : "bg-gray-100"
          }`}
        >
          Number
        </button>

        {/* Code Block */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          className={`px-3 py-1 rounded border ${
            editor.isActive("codeBlock") ? "bg-black text-white" : "bg-gray-100"
          }`}
        >
          Code
        </button>

        {/* Paragraph */}
        <button
          type="button"
          onClick={() => editor.chain().focus().setParagraph().run()}
          className={`px-3 py-1 rounded border ${
            editor.isActive("paragraph") ? "bg-black text-white" : "bg-gray-100"
          }`}
        >
          P
        </button>

        {/* AI BUTTON */}

  <button
    type="button"
    onClick={handleAIContent}
    disabled={aiLoading}
    className={`px-3 py-1 rounded border ${aiLoading ? "bg-gray-200" : "bg-gray-100 hover:bg-black hover:text-white"}`}
  >
    {aiLoading ? "Generating..." : "Enhance with AI"}
  </button>
      </div>

      {/* Editor */}
      <EditorContent editor={editor} className="min-h-[200px]" />
    </div>
  );
}