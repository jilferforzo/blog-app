import fs from "fs/promises";
import { ChatOpenAI } from "@langchain/openai";

// ---------- Model Setup ----------
const llm = new ChatOpenAI({
  model: "gpt-4o-mini",
  temperature: 0.9,
});

// ---------- Topic ----------
const topic = "AI-Powered Sustainability: Automating Carbon Footprint Calculations for Businesses";

// ---------- Helper: Clean JSON from AI output ----------
function cleanJSON(rawText) {
  rawText = rawText.replace(/```json|```/gi, "").trim();
  const firstBrace = rawText.indexOf("{");
  const lastBrace = rawText.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1) throw new Error("No JSON found in AI output");
  const jsonText = rawText.substring(firstBrace, lastBrace + 1);
  return JSON.parse(jsonText);
}

// ---------- Generate Blog JSON ----------
async function generateBlogJSON(topic) {
  const prompt = `
You are an expert sustainability content writer and copywriter.

Generate a detailed blog post in JSON format about the topic:
"${topic}"

Return JSON in this exact structure:
{
  "slug": "<URL-friendly slug based on the title>",
  "domain": "<Suggest an appropriate domain based on the topic>",
  "postName": "<Catchy blog title>",
  "author": "Carbalyze Team",
  "date": "<current date in DD MMM YYYY>",
  "timeToRead": "<estimate based on total words, e.g., 10 MIN READ>",
  "metaDescription": "<short summary for SEO>",
  "sections": [
    {
      "id": "<section-id>",
      "title": "<section title>",
      "content": "<full paragraph text>",
      "listItems": [
        {
          "id": 1,
          "label": "<list item title>",
          "description": "<list item description>"
        }
      ]
    }
  ]
}

- Generate 5–8 sections covering intro, problem, solution, benefits, steps, case study, and conclusion.
- Do NOT include anything outside of JSON.
`;

  const response = await llm.invoke(prompt);
  const rawText = response?.content?.[0]?.text || response?.text || JSON.stringify(response);

  try {
    const data = cleanJSON(rawText);

    // Slugify
    if (data.postName) {
      data.slug = data.postName
        .trim()
        .split(/\s+/)
        .map((word) => word.toLowerCase())
        .join("-");
    }

    // Estimate reading time
    if (!data.timeToRead && data.sections) {
      const wordCount = data.sections.reduce((acc, sec) => {
        const sectionWords = sec.content ? sec.content.split(/\s+/).length : 0;
        const listWords = sec.listItems
          ? sec.listItems.reduce((a, li) => a + (li.description?.split(/\s+/).length || 0), 0)
          : 0;
        return acc + sectionWords + listWords;
      }, 0);
      const timeMin = Math.max(1, Math.ceil(wordCount / 200));
      data.timeToRead = `${timeMin} MIN READ`;
    }

    // Add date
    if (!data.date) {
      const today = new Date();
      const options = { day: "2-digit", month: "short", year: "numeric" };
      data.date = today.toLocaleDateString("en-GB", options);
    }

    // Default domain
    if (!data.domain) {
      data.domain = "Supply Chain Sustainability & Compliance";
    }

    return data;
  } catch (err) {
    console.error("❌ Failed to parse AI output:", err);
    console.log("Raw AI Output:\n", rawText);
    return null;
  }
}

// ---------- Save as JSX (UI Component) ----------
async function saveBlogToJSX(blogJSON, filename) {
  const jsxContent = `
import React from "react";

export default function BlogTemplate() {
  const blog = ${JSON.stringify(blogJSON, null, 2)};

  return (
    <article className="bg-gradient-to-r from-[#041304] via-[#0A2A0F] to-[#041304] text-white min-h-screen">
      <header className="py-12 px-6 sm:px-10 md:px-16 lg:px-24">
        <h1 className="text-3xl md:text-5xl font-bold mb-4">{blog.postName}</h1>
        <p className="text-white/70 text-sm md:text-base">
          {blog.author} • {blog.date} • {blog.timeToRead}
        </p>
        <p className="mt-4 text-white/70 max-w-2xl">{blog.metaDescription}</p>
      </header>

      <main className="py-8 px-6 sm:px-10 md:px-16 lg:px-24 max-w-4xl mx-auto space-y-12">
        {blog.sections?.map((section, index) => (
          <section key={section.id || index} className="space-y-4">
            <h2 className="text-xl md:text-2xl font-semibold text-green-300">
              {section.title}
            </h2>
            <p className="text-white/80 leading-relaxed">{section.content}</p>

            {section.listItems?.length > 0 && (
              <ul className="list-disc pl-6 space-y-2">
                {section.listItems.map((li) => (
                  <li key={li.id}>
                    <strong>{li.label}:</strong>{" "}
                    <span className="text-white/70">{li.description}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </main>
    </article>
  );
}
`;

  await fs.writeFile(filename, jsxContent);
  console.log(`💾 UI JSX file saved to ${filename}`);
}

// ---------- Main Runner ----------
async function main() {
  const blogJSON = await generateBlogJSON(topic);
  if (!blogJSON) return;

  await fs.writeFile("blog.json", JSON.stringify(blogJSON, null, 2));
  console.log("💾 Blog JSON saved to blog.json");

  await saveBlogToJSX(blogJSON, "BlogTemplate.jsx");
}

main().catch((err) => console.error("❌ Error:", err));
