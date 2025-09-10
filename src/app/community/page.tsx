"use client";
import React from "react";
import CommunityCard from "@/components/home/CommunityCard";

export default function CommunityPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-4xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Community</h1>
        <section className="grid grid-cols-1 gap-6">
          <CommunityCard />
        </section>
      </main>
    </div>
  );
}
