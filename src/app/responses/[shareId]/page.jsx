"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, Eye, X, Lock, Send } from "lucide-react";
import Header from "@/Components/Header";
import Footer from "@/Components/Footer";

export default function PublicResponsesPage() {
  const { shareId } = useParams();
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState(null);

  useEffect(() => {
    if (!shareId) return;

    async function fetchPublicResponses() {
      try {
        const res = await axios.get(`/api/public/responses/${shareId}`);
        setResponses(res.data.responses || []);
      } catch (error) {
        if (error.response?.status === 404 || error.response?.status === 400) {
          setNotFound(true);
        }
      } finally {
        setLoading(false);
      }
    }

    fetchPublicResponses();
  }, [shareId]);

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-10 max-w-4xl">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-[#4212de]/10 px-4 py-2 rounded-full mb-4">
            <Lock className="w-4 h-4 text-[#4212de]" />
            <span className="text-[#4212de] font-semibold text-sm">
              Public Anonymous Responses
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-3">
            Anonymous Responses
          </h1>
          <p className="text-gray-600 text-lg">
            Messages shared publicly by the Secret Box owner
          </p>
        </div>

        {loading ? (
          <div className="text-center py-16 text-gray-500">
            Loading responses...
          </div>
        ) : notFound ? (
          <div className="bg-gray-50 border border-gray-200 rounded-2xl p-10 text-center">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              Link Not Found or Disabled
            </h2>
            <p className="text-gray-600 mb-6">
              This public responses link is invalid or has been revoked by the
              owner.
            </p>
            <a
              href="/home"
              className="inline-flex items-center gap-2 bg-[#4212de] hover:bg-[#3010b8] text-white py-3 px-6 rounded-xl font-medium transition-colors"
            >
              <Send className="w-4 h-4" />
              Create Your Secret Box
            </a>
          </div>
        ) : responses.length === 0 ? (
          <div className="bg-gray-50 border border-gray-200 rounded-2xl p-10 text-center">
            <MessageCircle className="w-10 h-10 text-blue-500 mx-auto mb-3" />
            <h2 className="text-xl font-semibold text-gray-800 mb-1">
              No Responses Yet
            </h2>
            <p className="text-gray-600">
              No anonymous messages have been received yet.
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {responses.map((msg) => (
              <motion.div
                key={msg.id}
                className="bg-gradient-to-r from-gray-50 to-blue-50 border-gray-200 hover:from-gray-100 hover:to-blue-100 rounded-2xl p-6 border transition-all cursor-pointer hover:shadow-lg"
                whileHover={{ scale: 1.01, y: -2 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => setSelectedMessage(msg)}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white text-lg shadow-md">
                        💬
                      </div>
                    </div>
                    <p className="text-gray-800 text-lg leading-relaxed line-clamp-2">
                      {msg.text}
                    </p>
                  </div>
                  <Eye className="w-5 h-5 text-blue-500 opacity-50 shrink-0" />
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {!loading && !notFound && (
          <div className="mt-10 text-center">
            <a
              href="/home"
              className="inline-flex items-center gap-2 bg-[#122dde] hover:bg-[#0e23b5] text-white py-4 px-8 rounded-2xl font-semibold text-lg shadow-md transition-all"
            >
              <Send className="w-5 h-5" />
              Create your Anonymous message Link
            </a>
          </div>
        )}
      </main>

      <AnimatePresence>
        {selectedMessage && (
          <motion.div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedMessage(null)}
          >
            <motion.div
              className="bg-white rounded-3xl p-8 max-w-lg w-full border border-gray-200 shadow-2xl"
              initial={{ scale: 0.8, opacity: 0, y: 50 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: 50 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white text-xl shadow-md">
                    💬
                  </div>
                  <h3 className="text-gray-800 font-semibold">
                    Anonymous Message
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedMessage(null)}
                  className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center text-gray-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100">
                <p className="text-gray-800 text-lg leading-relaxed">
                  {selectedMessage.text}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}
