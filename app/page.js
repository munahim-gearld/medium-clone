"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";

export default function Home() {

  const { data: session, status } = useSession();
  const [posts, setPosts] = useState([]);
  const [search, setSearch] = useState("");

  const fetchPosts = async (searchValue = "") => {

    const res = await fetch(`/api/posts?search=${searchValue}`);
    const data = await res.json();

    setPosts(data);
  };

  useEffect(() => {

    if (!session) return;

    fetchPosts();

  }, [session]);


  useEffect(() => {

    if (!session) return;

    const delay = setTimeout(() => {

      fetchPosts(search);

    }, 400);

    return () => clearTimeout(delay);

  }, [search]);



  if (status === "loading") {
    return (
      <div className="text-center mt-20 text-gray-500">
        Loading...
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center">

      {/* Hero */}

      <section className="w-full bg-white shadow-md py-20 flex flex-col items-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 text-center">
          Welcome to Blog Platform
        </h1>

        <p className="text-gray-600 text-lg md:text-xl mb-6 text-center max-w-2xl">
          Create, share, and manage your posts seamlessly with secure login.
        </p>

        {!session && (
          <Link
            href="/login"
            className="bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition"
          >
            Login to Read Posts
          </Link>
        )}

        {session && (
          <Link
            href="/create-post"
            className="bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition"
          >
            Create Your First Post
          </Link>
        )}

      </section>


      {/* SEARCH BAR */}

      {session && (

        <div className="mt-10 w-full max-w-xl px-4">

          <input
            type="text"
            placeholder="Search posts by title or content..."
            className="w-full border p-3 rounded-lg"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

        </div>

      )}


      {/* POSTS */}

      {session && (

        <section className="mt-20 w-full max-w-6xl px-4">

          <h2 className="text-3xl font-bold mb-8 text-center">
            Latest Posts
          </h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

            {posts.length === 0 && (
              <p className="text-gray-500">No posts found</p>
            )}

            {posts.map((post) => (

              <div
                key={post._id}
                className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition"
              >
                {/* Post Image */}
    {/* {post.image && ( */}
      <img
        src={post.image && post.image.trim() !== "" ? post.image : "/default-image.jpg"}
        alt={post.title}
        className="w-full h-48 object-cover rounded mb-3"
      />
    {/* )} */}

                <h3 className="text-xl font-bold mb-2">
                  {post.title}
                </h3>

                <p className="text-gray-500 text-sm mb-2">
                  By {post.author?.name || "Unknown"} •{" "}
                  {new Date(post.createdAt).toLocaleDateString()}
                </p>

                <Link
                  href={`/posts/${post._id}`}
                  className="text-blue-600 hover:underline"
                >
                  Read More →
                </Link>

              </div>

            ))}

          </div>

        </section>

      )}

      {!session && (

        <div className="mt-20 text-center text-gray-500">
          Please login to view posts
        </div>

      )}

      <footer className="mt-20 py-6 w-full text-center text-gray-400">
        © 2026 Munahim Gearld
      </footer>

    </div>
  );
}