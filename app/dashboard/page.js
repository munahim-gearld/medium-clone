import { getServerSession } from "next-auth/next";
import { authOptions } from "../api/auth/[...nextauth]/route";
import connectDB from "@/lib/mongodb";
import Post from "@/models/Post";
import DashboardPosts from "./DashboardPosts";

export default async function Dashboard() {
  const session = await getServerSession(authOptions);

  if (!session) {
    return (
      <div className="text-center mt-20">
        <p>
          Please{" "}
          <a href="/login" className="text-blue-600 underline">
            login
          </a>{" "}
          to access dashboard.
        </p>
      </div>
    );
  }

  await connectDB();

  // Convert to plain objects for client component
  const posts = JSON.parse(
    JSON.stringify(
      await Post.find({ author: session.user._id || session.user.id }).sort({
        createdAt: -1,
      })
    )
  );

  return (
    <div className="max-w-4xl mx-auto mt-10 p-6 bg-white rounded shadow-md">
      <h1 className="text-3xl font-bold mb-6">My Dashboard</h1>
      <DashboardPosts posts={posts} />
    </div>
  );
}