"use client";

import { useEffect, useState } from "react";
import { CategoriesSection } from "@/components/home/CategoriesSection";
import { FeaturedPackages } from "@/components/home/FeaturedPackages";
import { HeroSection } from "@/components/home/HeroSection";
import { HowItWorks } from "@/components/home/HowItWorks";
import { PartnerCTA } from "@/components/home/PartnerCTA";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { apiFetch } from "@/lib/api";
import { CateringPackage, Category, Review } from "@/types";

export default function HomePage() {
  const [featuredPackages, setFeaturedPackages] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function loadHomeData() {
      try {
        const [pkgRes, catRes, revRes] = await Promise.allSettled([
          apiFetch<{ data: CateringPackage[] }>("/api/packages?featured=true&limit=6"),
          apiFetch<{ data: Category[] }>("/api/categories"),
          apiFetch<{ data: Review[] }>("/api/reviews?limit=6"),
        ]);

        if (!mounted) return;
        if (pkgRes.status === "fulfilled") {
          setFeaturedPackages(pkgRes.value.data || []);
        }
        if (catRes.status === "fulfilled") {
          setCategories(catRes.value.data || []);
        }
        if (revRes.status === "fulfilled") {
          setReviews(revRes.value.data || []);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadHomeData();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <>
      <HeroSection />
      <CategoriesSection categories={categories} isLoading={loading} />
      <FeaturedPackages packages={featuredPackages} isLoading={loading} />
      <HowItWorks />
      <WhyChooseUs />
      <TestimonialsSection reviews={reviews} isLoading={loading} />
      <PartnerCTA />
    </>
  );
}
