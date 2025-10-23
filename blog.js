import fs from "fs/promises";
import path from "path";
import "dotenv/config"; // loads .env automatically
import OpenAI from "openai";

// ---------- OpenAI Setup ----------
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// ---------- Topics ----------
const topics = [
  "Why Scope 3 Emissions Are Critical for Modern Supply Chains",
];

// ---------- Helper: Safe AI Call ----------
async function safeInvoke(prompt, retries = 5) {
  for (let i = 0; i < retries; i++) {
    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
      });

      const text = completion.choices[0].message.content;
      return { text };
    } catch (err) {
      const msg = err.message || "";
      if (msg.includes("rate limit") || msg.includes("429")) {
        console.warn(`⏳ Rate limit hit — waiting 60s before retry...`);
        await new Promise((res) => setTimeout(res, 60000));
      } else {
        console.warn(`⚠️ Attempt ${i + 1} failed: ${msg}`);
        await new Promise((res) => setTimeout(res, 5000));
      }
      if (i === retries - 1) throw err;
    }
  }
}

// ---------- Helper: Extract JSON ----------
function cleanJSON(rawText) {
  rawText = rawText.replace(/```json|```/gi, "").trim();
  const firstBrace = rawText.indexOf("{");
  const lastBrace = rawText.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1) {
    throw new Error("No JSON found in AI output");
  }
  return JSON.parse(rawText.substring(firstBrace, lastBrace + 1));
}

// ---------- Generate Blog JSON ----------
async function generateBlogJSON(topic) {
  const prompt = `
Generate only JSON (no explanations) for a blog post about:
"${topic}"

The total content length (all sections combined) should be around 200 words.

Use exactly this format:
{
  "slug": "<slug>",
  "domain": "sustainability",
  "postName": "<title>",
  "author": "Carbalyze Team",
  "date": "<DD MMM YYYY>",
  "timeToRead": "<X MIN READ>",
  "metaDescription": "<SEO summary>",
  "sections": [
    {
      "id": "<section-id>",
      "title": "<section title>",
      "content": "<paragraph>",
      "listItems": [
        { "id": 1, "label": "<label>", "description": "<description>" }
      ]
    }
  ]
}

Make sure the combined content (all sections) is close to 200 words.
`;
  const response = await safeInvoke(prompt);
  const rawText = response?.text || "";
  return cleanJSON(rawText);
}

// ---------- Rest of your code remains the same ----------
function toPascalCase(str) {
  return str
    .replace(/[^a-zA-Z0-9 ]/g, " ")
    .replace(/\s+([a-zA-Z])/g, (_, c) => c.toUpperCase())
    .replace(/^\w/, (c) => c.toUpperCase())
    .replace(/\s/g, "");
}

function generateJSXContent(blogJSON, keyName) {
  const componentName = toPascalCase(blogJSON.slug) + "Component";
  return `
"use client";
import { useMemo } from "react";

export default function ${componentName}({ blog }) {
  if (!blog) return <div className="text-white p-8">Loading...</div>;

  const getSectionById = useMemo(() => {
    return (id) => blog.sections.find((section) => section.id === id);
  }, [blog]);

  return (
    <main className="bg-gradient-to-r from-[#041304] via-[#0A2A0F] to-[#041304] text-white min-h-screen">
      <header className="relative py-12 px-6 sm:px-10 md:px-16 lg:px-24">
        <h1 className="text-xl sm:text-xl md:text-2xl lg:text-4xl py-6 font-bold mt-4 mb-6 max-w-3xl leading-tight">
          {blog.postName}
        </h1>
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-primary-light animate-pulse rounded-full" />
          <div>
            <p className="text-sm md:text-base font-semibold text-white/70">{blog.author}</p>
            <div className="flex flex-row sm:space-x-2 text-xs sm:text-sm text-white/70">
              <p>{blog.date}</p>
              <p>•</p>
              <p>{blog.timeToRead}</p>
            </div>
          </div>
        </div>
      </header>

      <section className="py-12 px-6 sm:px-10 md:px-16 lg:px-24 max-w-max mx-auto">
        <article aria-live="polite">
          {blog.sections.map((section, index) => (
            <section id={section.id} key={section.id} data-index={index} className="content-section mb-12">
              <h3 className="text-md sm:text-lg md:text-xl font-bold mb-4">{section.title}</h3>
              {section.content && (
                <p className="text-sm md:text-base leading-relaxed text-white/70 whitespace-pre-line">{section.content}</p>
              )}
              {section.listItems && (
                <ul className="list-disc pl-6 mt-4 space-y-2">
                  {section.listItems.map((item, i) => (
                    <li key={i}><strong>{item.label}</strong> {item.description}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </article>
      </section>
    </main>
  );
}
`;
}
// ---------- Main ----------
async function main() {
  const publicDir = path.resolve("public");
  const srcDir = path.resolve("src");
  await fs.mkdir(publicDir, { recursive: true });
  await fs.mkdir(srcDir, { recursive: true });

  // Load existing blog.json if it exists
  let combinedJSON = { BlogPage: { cards: [] }, BlogPostPage: {} };
  const blogJsonPath = path.join(publicDir, "blog.json");
  try {
    const data = await fs.readFile(blogJsonPath, "utf-8");
    combinedJSON = JSON.parse(data);
  } catch {
    console.log("No existing blog.json found — creating new.");
  }

  const blogPage = combinedJSON.BlogPage;
  const blogPostPage = combinedJSON.BlogPostPage;

  // --------- Generate new blogs ---------
  for (const topic of topics) {
    const slugKey = topic.split(" ")[0].replace(/[^a-zA-Z]/g, "");
    if (Object.values(blogPostPage).some(post => post.postName === topic)) {
      console.log(`✅ Topic already exists, skipping: ${topic}`);
      continue;
    }

    console.log(`🧠 Generating blog for: ${topic}`);
    const blogJSON = await generateBlogJSON(topic);
    if (!blogJSON) continue;

    const componentName = toPascalCase(blogJSON.slug) + "Component";
    const keyName = blogJSON.postName.split(":")[0].split(" ")[0].replace(/[^a-zA-Z]/g, "");

    // Only write JSX if it doesn't exist
    const jsxPath = path.join(srcDir, `${componentName}.jsx`);
    try {
      await fs.access(jsxPath);
      console.log(`✅ JSX already exists: ${jsxPath}`);
    } catch {
      const jsxTemplate = generateJSXContent(blogJSON, keyName);
      await fs.writeFile(jsxPath, jsxTemplate.trim());
      console.log(`💾 JSX saved: ${jsxPath}`);
    }

    // Append new blog to JSON
    blogPage.cards.push({
      slug: blogJSON.slug,
      category: "Carbalyze",
      title: blogJSON.postName,
      description: blogJSON.metaDescription,
      date: blogJSON.date,
      timeToRead: blogJSON.timeToRead,
      author: blogJSON.author,
    });
    blogPostPage[keyName] = blogJSON;

    await new Promise((res) => setTimeout(res, 2000)); // avoid rate limit
  }

  // --------- Build imports & mapping for ALL blogs ---------
  const appImports = [];
  const blogPostsMapping = [];

  for (const key of Object.keys(blogPostPage)) {
    const blogJSON = blogPostPage[key];
    const componentName = toPascalCase(blogJSON.slug) + "Component";
    const jsxPath = path.join(srcDir, `${componentName}.jsx`);

    // Ensure JSX exists for old blogs (optional)
    try {
      await fs.access(jsxPath);
    } catch {
      const jsxTemplate = generateJSXContent(blogJSON, key);
      await fs.writeFile(jsxPath, jsxTemplate.trim());
      console.log(`💾 JSX saved for old blog: ${jsxPath}`);
    }

    appImports.push(`import ${componentName} from "./${componentName}.jsx";`);
    blogPostsMapping.push(
      `"${key}": { component: ${componentName}, title: "${blogJSON.postName}", description: "${blogJSON.metaDescription}" }`
    );
  }

  // Save updated blog.json
  await fs.writeFile(blogJsonPath, JSON.stringify({ BlogPage: blogPage, BlogPostPage: blogPostPage }, null, 2));
  console.log("💾 blog.json updated");

  // Save App.js with all blogs
  const appJsContent = `
"use client";
import { useEffect, useState } from "react";
${appImports.join("\n")}

const blogPosts = {
${blogPostsMapping.join(",\n")}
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
`;

  await fs.writeFile(path.join(srcDir, "App.js"), appJsContent.trim());
  console.log("💾 App.js updated successfully");
}


main().catch((err) => console.error("❌ Error:", err));
