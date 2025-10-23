"use client";
import { useEffect, useState } from "react";
import AiPoweredSustainabilityAutomatingCarbonFootprintCalculationsComponent from "./AiPoweredSustainabilityAutomatingCarbonFootprintCalculationsComponent.jsx";

const blogPosts = {
"AIPowered": { component: AiPoweredSustainabilityAutomatingCarbonFootprintCalculationsComponent, title: "AI-Powered Sustainability: Automating Carbon Footprint Calculations for Businesses", description: "Explore how AI technology is transforming the way businesses calculate and manage their carbon footprints, leading to enhanced sustainability efforts." }
};

export default function App() {
  const [blog, setBlog] = useState(null);
  const [blogKey, setBlogKey] = useState(null);

  useEffect(() => {
    fetch("/blog.json")
      .then(res => res.json())
      .then(data => {
        const firstKey = Object.keys(data.BlogPostPage)[0];
        setBlogKey(firstKey);
        setBlog(data.BlogPostPage[firstKey]);
      })
      .catch(err => console.error("Error loading blog.json:", err));
  }, []);

  if (!blog || !blogKey) return <div className="text-white p-8">Loading...</div>;

  const BlogComponent = blogPosts[blogKey]?.component;

  if (!BlogComponent) return <div className="text-white p-8">Blog component not found.</div>;

  return <BlogComponent blog={blog} />;
}