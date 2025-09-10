"use client";
import React from "react";
import RecyclingCard from "@/components/home/RecyclingCard";
import CommunityCard from "@/components/home/CommunityCard";
import RecyclingMapWidget from "@/components/home/RecyclingMapWidget";
import ActivitySection from "@/components/home/ActivitySection";
import { useDashboardNavigation } from "@/hooks/useDashboardNavigation";
import { useDashboardData } from "@/hooks/useDashboardData";

export default function Home() {
  const { handleRecyclingMapPress } = useDashboardNavigation();
  const { userStats, activities } = useDashboardData();

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Home</h1>
        </div>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <RecyclingCard bottlesRecycled={userStats.bottlesRecycled} />
          <CommunityCard />
          <RecyclingMapWidget onClick={handleRecyclingMapPress} />
        </section>

        <section>
          <ActivitySection activities={activities} />
        </section>
      </main>
    </div>
  );
}
