"use client";

export default function AiPoweredSustainabilityAutomatingCarbonFootprintCalculationsComponent({ blog, visibleHeader = true, visibleSections = [] }) {
  if (!blog) return <div className="text-white p-8">Loading...</div>;

  return (
    <main className="bg-gradient-to-r from-[#041304] via-[#0A2A0F] to-[#041304] text-white min-h-screen">
      {/* Header */}
      <header className="relative py-12 px-6 sm:px-10 md:px-16 lg:px-24">
        <div className="absolute inset-0 overflow-hidden">
          <svg
            className="absolute inset-0 w-full h-full opacity-30 dark:opacity-20"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <path
              fill="none"
              stroke="url(#gradient1)"
              strokeWidth="0.5"
              d="M0,50 C20,60 40,40 60,50 C80,60 100,40 100,50 L100,100 L0,100 Z"
            />
            <path
              fill="none"
              stroke="url(#gradient2)"
              strokeWidth="0.5"
              d="M0,60 C30,70 70,30 100,60 L100,100 L0,100 Z"
            />
            <path
              fill="none"
              stroke="url(#gradient3)"
              strokeWidth="0.5"
              d="M0,70 C20,80 80,20 100,70 L100,100 L0,100 Z"
            />
            <defs>
              <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
              <linearGradient id="gradient2" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ec4899" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
              <linearGradient id="gradient3" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#ec4899" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <h1 className={`text-xl sm:text-xl md:text-2xl lg:text-4xl py-6 font-bold mt-4 mb-6 max-w-3xl leading-tight transition-all duration-700 transform ${visibleHeader ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"} delay-100`}>{blog.postName}</h1>
        <div className={`flex items-center gap-4 transition-all duration-700 transform ${visibleHeader ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"} delay-300`}>
          <div className="w-10 h-10 bg-primary-light animate-pulse rounded-full" />
          <div>
            <p className="text-sm md:text-base font-semibold text-white/70">{blog.author}</p>
            <div className="flex flex-row sm:space-x-2 space-y-2 sm:space-y-0 text-xs sm:text-sm text-white/70">
              <p>{blog.date}</p>
              <p>•</p>
              <p>{blog.timeToRead}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <section className="py-12 px-6 sm:px-10 md:px-16 lg:px-24 max-w-max mx-auto">
        <article aria-live="polite">
          {blog.sections.map((section, index) => (
            <section
              key={section.id}
              data-index={index}
              className={`content-section mb-12 transition-all duration-700 ease-out transform ${visibleSections[index] ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}
              role="article"
              aria-labelledby={`section-title-${index}`}
              aria-describedby={`section-content-${index}`}
            >
              <h3 className="text-md sm:text-lg md:text-xl font-bold mb-4">{section.title}</h3>

              {/* Main paragraph */}
              {section.content && (
                <p className="text-sm md:text-base leading-relaxed text-white/70 whitespace-pre-line">
                  {section.content}
                </p>
              )}

              {/* Additional paragraph (if exists) */}
              {section.bottomContent && (
                <p className="text-sm md:text-base leading-relaxed mt-6 text-white/70 whitespace-pre-line">
                  {section.bottomContent}
                </p>
              )}

              {/* Any extra paragraphs array */}
              {section.extraParagraphs && section.extraParagraphs.length > 0 && (
                <div className="mt-6 space-y-4">
                  {section.extraParagraphs.map((para, pIndex) => (
                    <p key={pIndex} className="text-sm md:text-base leading-relaxed text-white/70 whitespace-pre-line">
                      {para}
                    </p>
                  ))}
                </div>
              )}

              {/* List Items */}
              {section.listItems && (
                <ul className="list-disc pl-6 mt-4 space-y-2" role="list">
                  {section.listItems.map((item, i) => (
                    <li key={i} role="listitem">
                      <strong>{item.label}</strong>{" "}
                      <span className="text-white/70">{item.description}</span>

                      {/* Sub items */}
                      {item.subItems && (
                        <ul className="list-disc pl-6 mt-2 space-y-1 text-white/70 text-sm sm:text-base">
                          {item.subItems.map((subItem, subIndex) => (
                            <li key={subIndex}>{subItem.label}</li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                </ul>
              )}

              {/* Extra bullet points */}
              {section.extraPoints && section.extraPoints.length > 0 && (
                <ul className="list-disc pl-6 mt-4 space-y-2 text-white/70">
                  {section.extraPoints.map((point, idx) => (
                    <li key={idx}>{point}</li>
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