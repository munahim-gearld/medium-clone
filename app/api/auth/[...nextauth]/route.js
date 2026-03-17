import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      authorization: { params: { prompt: "select_account" } },
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: { email: {}, password: {} },
      async authorize(credentials) {
        await connectDB();

        const user = await User.findOne({ email: credentials.email });
        if (!user) throw new Error("User not found");

        const isMatch = await bcrypt.compare(credentials.password, user.password);
        if (!isMatch) throw new Error("Incorrect password");

        return user; // go to JWT callback
      },
    }),
  ],

  pages: { signIn: "/login", error: "/login" },

  session: { strategy: "jwt" },

  callbacks: {
    // 🔹 JWT callback: ensure token has _id
      async jwt({ token, user }) {

  // first login
  if (user) {
    token._id = user._id?.toString();
    token.name = user.name;
    token.email = user.email;
    token.image = user.image;
  }

  return token;
},

    // 🔹 Session callback: attach _id to session
    async session({ session, token }) {

    if (token) {
      session.user._id = token._id;
      session.user.name = token.name;
      session.user.email = token.email;
      session.user.image = token.image;
    }

    return session;
  },

    // 🔹 Google signIn callback
    async signIn({ user, account }) {
      if (account.provider === "google") {
        await connectDB();

        const existingUser = await User.findOne({ email: user.email });

        if (!existingUser) {
          const newUser = await User.create({
            name: user.name,
            email: user.email,
            image: user.image,
          });
          user._id = newUser._id; // attach _id
        } else {
          user._id = existingUser._id; // attach existing _id
        }
      }
      return true;
    },
  },

  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };