import connectDB from "@/lib/mongodb";
import Post from "@/models/Post";

// CREATE POST
export async function POST(req) {
  await connectDB();

  try {
    const body = await req.json();
    const newPost = await Post.create(body);

    return new Response(JSON.stringify(newPost), { status: 201 });

  } catch (err) {
    console.error(err);
    return new Response(
      JSON.stringify({ error: "Failed to create post" }),
      { status: 500 }
    );
  }
}


// GET POSTS WITH SEARCH

export async function GET(req) {

  await connectDB();

  try {

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";

    let query = {};

    if (search) {
      query = {
        $or: [
          { title: { $regex: search, $options: "i" } },
          { content: { $regex: search, $options: "i" } },
        ],
      };
    }

    const posts = await Post.find(query)
      .populate("author", "name image")
      .sort({ createdAt: -1 });

    return new Response(JSON.stringify(posts), { status: 200 });

  } catch (err) {

    console.error(err);
    return new Response(
      JSON.stringify({ error: "Failed to fetch posts" }),
      { status: 500 }
    );

  }
}