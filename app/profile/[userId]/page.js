import connectDB from "@/lib/mongodb";
import Post from "@/models/Post";
import PostWrapper from "../../components/PostWrapper";
import mongoose from "mongoose";

export default async function UserProfilePage({ params }) {
  // 1️⃣ Unwrap params properly
  const unwrappedParams = await params; // <- await here
  const userId = unwrappedParams.userId;

  await connectDB();

  console.log("PARAMS userId:", userId);

  // 2️⃣ Fetch posts by this user
  const posts = await Post.find({
    author: new mongoose.Types.ObjectId(userId)
  }).sort({ createdAt: -1 });

  console.log("Fetched posts:", posts);

  if (!posts || posts.length === 0) {
    return <p className="text-center mt-20">No posts yet</p>;
  }

  return (
    <PostWrapper>
      <h1 className="text-3xl font-bold mb-6">User's Posts</h1>
      <div className="space-y-6">
        {posts.map((post) => (
          <div key={post._id} className="border p-4 rounded hover:shadow">
            <h2 className="text-xl font-semibold">{post.title}</h2>
            <p className="text-gray-500 text-sm mb-2">
              {new Date(post.createdAt).toLocaleDateString()}
            </p>
            <p className="text-gray-700 line-clamp-3">{post.content}</p>
          </div>
        ))}
      </div>
    </PostWrapper>
  );
}