"use client";

import { motion } from "framer-motion";

export default function PostWrapper({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-3xl mx-auto mt-10 p-6 bg-white rounded shadow-md"
    >
      {children}
    </motion.div>
  );
}