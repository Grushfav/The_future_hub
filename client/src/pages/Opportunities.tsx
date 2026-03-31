export default function Opportunities() {
  const NAVY = "#002663";
  const ORANGE = "#F39200";

  type Category =
    | "Tech & Data"
    | "Business & Management"
    | "Creative & Communication"
    | "STEM & Sustainability";

  type Opportunity = {
    title: string;
    employer: string;
    duration?: string;
    skills: string[];
    certificationTieIn?: string;
    category: Category;
  };

  const OPPORTUNITIES: Opportunity[] = [
    // Tech & Data
    {
      category: "Tech & Data",
      title: "Junior Web Developer (Internship)",
      skills: ["HTML", "CSS", "JavaScript", "React"],
      employer: "Local startup or SMART Solutions LTD",
      duration: "3–6 months",
    },
    {
      category: "Tech & Data",
      title: "Data Analyst Assistant",
      skills: ["Excel", "SQL", "Python", "Power BI"],
      employer: "Bank or insurance company",
      duration: "Full-time entry level",
    },
    {
      category: "Tech & Data",
      title: "IT Support Technician",
      skills: ["Networking basics", "Troubleshooting", "Customer service"],
      employer: "University IT department or local firm",
    },

    // Business & Management
    {
      category: "Business & Management",
      title: "Project Management Intern",
      skills: ["Organization", "MS Project", "Teamwork"],
      employer: "Consulting firm or NGO",
      certificationTieIn: "PMP prep",
    },
    {
      category: "Business & Management",
      title: "Marketing & Social Media Assistant",
      skills: ["Canva", "Content writing", "Analytics"],
      employer: "Local brand or tourism company",
    },
    {
      category: "Business & Management",
      title: "Business Analyst Trainee",
      skills: [
        "Research",
        "Reporting",
        "Presentation skills",
      ],
      employer: "Public sector or corporate office",
    },

    // Creative & Communication
    {
      category: "Creative & Communication",
      title: "Graphic Design Intern",
      skills: ["Adobe Illustrator", "Photoshop", "Canva"],
      employer: "Creative agency or Future Hub branding team",
    },
    {
      category: "Creative & Communication",
      title: "Content Writer / Copywriter",
      skills: ["Writing", "Editing", "SEO basics"],
      employer: "Media house or online publication",
    },
    {
      category: "Creative & Communication",
      title: "Video Production Assistant",
      skills: ["Premiere Pro", "Storytelling", "Camera work"],
      employer: "University communications office",
    },

    // STEM & Sustainability
    {
      category: "STEM & Sustainability",
      title: "Research Assistant (STEM)",
      skills: ["Lab techniques", "Data collection", "Report writing"],
      employer: "UWI faculty project",
    },
    {
      category: "STEM & Sustainability",
      title: "Sustainability Officer Intern",
      skills: [
        "Environmental management",
        "Reporting",
        "ISO 14001 awareness",
      ],
      employer: "NGO or government agency",
    },
    {
      category: "STEM & Sustainability",
      title: "Cybersecurity Trainee",
      skills: ["CompTIA Security+ prep", "Risk analysis"],
      employer: "Tech consultancy or bank",
    },
  ];

  function Icon({
    kind,
  }: {
    kind: "skills" | "duration" | "cert" | "employer";
  }) {
    const common = {
      width: 18,
      height: 18,
      viewBox: "0 0 24 24",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      "aria-hidden": true,
    } as const;

    const stroke = NAVY;
    const accent = ORANGE;

    if (kind === "skills") {
      return (
        <svg {...common}>
          <path
            d="M7 7h10v4H7V7Z"
            fill={accent + "1A"}
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M6 13h12v4H6v-4Z"
            fill={accent + "1A"}
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M9 10h6M9 15h6"
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    }

    if (kind === "duration") {
      return (
        <svg {...common}>
          <path
            d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6Z"
            fill={accent + "1A"}
            stroke={stroke}
            strokeWidth="1.8"
          />
          <path
            d="M8 10h8M8 13h5"
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    }

    if (kind === "cert") {
      return (
        <svg {...common}>
          <path
            d="M6 3h12a2 2 0 0 1 2 2v14l-8-3-8 3V5a2 2 0 0 1 2-2Z"
            fill={accent + "1A"}
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );
    }

    return (
      <svg {...common}>
        <path
          d="M4 10c0-3 2-6 8-6s8 3 8 6v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8Z"
          fill={accent + "1A"}
          stroke={stroke}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M8 14h8"
          stroke={stroke}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  function SkillsChips({ skills }: { skills: string[] }) {
    return (
      <div className="flex flex-wrap gap-2">
        {skills.map((s) => (
          <span
            key={s}
            className="inline-flex items-center rounded-[12px] bg-white border border-black/5 px-3 py-1 text-xs font-semibold text-[#002663]"
          >
            {s}
          </span>
        ))}
      </div>
    );
  }

  function opportunityDetails(title: string) {
    const t = title.toLowerCase();
    if (t.includes("web developer")) {
      return {
        focus:
          "Build responsive web interfaces with React, while learning practical front-end workflows.",
        bullets: [
          "Create UI components using HTML/CSS/JavaScript + React",
          "Collaborate with a mentor to ship small, reviewable features",
          "Debug issues and improve performance and accessibility",
        ],
      };
    }
    if (t.includes("data analyst")) {
      return {
        focus:
          "Turn raw data into clear insights and dashboards for decision-making.",
        bullets: [
          "Clean and analyze datasets using Excel + SQL",
          "Create reports and visuals in Power BI",
          "Document findings in simple, employer-friendly language",
        ],
      };
    }
    if (t.includes("it support")) {
      return {
        focus:
          "Support users and maintain systems by troubleshooting and applying customer-ready fixes.",
        bullets: [
          "Handle helpdesk requests and basic networking issues",
          "Diagnose problems and communicate solutions clearly",
          "Keep simple logs of issues and resolutions",
        ],
      };
    }
    if (t.includes("project management")) {
      return {
        focus:
          "Help plan work, coordinate teams, and support delivery with structured documentation.",
        bullets: [
          "Assist with timelines, schedules, and task tracking (MS Project)",
          "Support team coordination and meeting notes",
          "Organize project documentation for stakeholders",
        ],
      };
    }
    if (t.includes("marketing")) {
      return {
        focus:
          "Support campaigns using design, content, and simple analytics to improve engagement.",
        bullets: [
          "Create visuals with Canva and basic design workflows",
          "Draft content and support SEO basics",
          "Use analytics to suggest improvements to posts/campaigns",
        ],
      };
    }
    if (t.includes("business analyst")) {
      return {
        focus:
          "Research needs, prepare clear reports, and help teams make better business decisions.",
        bullets: [
          "Collect requirements and summarize findings",
          "Prepare simple reports and presentations",
          "Support stakeholder updates and follow-up actions",
        ],
      };
    }
    if (t.includes("graphic design")) {
      return {
        focus:
          "Produce brand-ready visuals and learn a practical design workflow from concept to delivery.",
        bullets: [
          "Design assets using Illustrator/Photoshop/Canva",
          "Work from briefs and feedback to refine outputs",
          "Maintain consistent branding across materials",
        ],
      };
    }
    if (t.includes("content writer") || t.includes("copywriter")) {
      return {
        focus:
          "Write and edit content for clarity and impact, with a foundation in SEO thinking.",
        bullets: [
          "Draft content with clear structure and tone",
          "Edit for accuracy, readability, and consistency",
          "Apply basic SEO ideas to improve discoverability",
        ],
      };
    }
    if (t.includes("video production")) {
      return {
        focus:
          "Support video creation from scripting and storytelling to recording and editing.",
        bullets: [
          "Assist with camera setup and basic production tasks",
          "Help with story outlines and shot planning",
          "Edit footage in Premiere Pro and prepare final exports",
        ],
      };
    }
    if (t.includes("research assistant")) {
      return {
        focus:
          "Support real projects through data collection, documentation, and report writing.",
        bullets: [
          "Collect and organize data with attention to detail",
          "Assist with lab/project tasks (as applicable)",
          "Write clear updates that communicate results",
        ],
      };
    }
    if (t.includes("sustainability")) {
      return {
        focus:
          "Support sustainability efforts through reporting and practical awareness of standards.",
        bullets: [
          "Gather and organize environmental metrics and notes",
          "Draft reports and summaries for stakeholders",
          "Learn ISO 14001 awareness through project participation",
        ],
      };
    }
    if (t.includes("cybersecurity")) {
      return {
        focus:
          "Learn security fundamentals by working through real-world risk and troubleshooting scenarios.",
        bullets: [
          "Build readiness for Security+ concepts",
          "Support risk analysis and basic security documentation",
          "Help identify improvements for safer operations",
        ],
      };
    }
    return {
      focus:
        "Gain hands-on experience aligned to your interests, with mentorship and practical outcomes.",
      bullets: [
        "Learn by building real deliverables",
        "Get feedback and iterate on your work",
        "Document progress for future applications",
      ],
    };
  }

  const categories: Category[] = [
    "Tech & Data",
    "Business & Management",
    "Creative & Communication",
    "STEM & Sustainability",
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-[family-name:var(--font-heading)] font-bold text-[#002663]">
          Opportunities
        </h1>
        <p className="text-[#002663]/75 mt-1">
          Explore internships and entry-level roles across key student pathways.
        </p>
      </div>

      {categories.map((cat) => {
        const items = OPPORTUNITIES.filter((o) => o.category === cat);
        return (
          <section key={cat} className="space-y-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <h2 className="text-lg md:text-xl font-[family-name:var(--font-heading)] font-bold text-[#002663]">
                {cat}
              </h2>
              <span className="text-xs uppercase tracking-wide rounded-[12px] bg-[#F39200]/30 text-[#002663] px-3 py-1 font-bold">
                {items.length} opportunities
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {items.map((o) => {
                const details = opportunityDetails(o.title);
                return (
                  <article
                    key={o.title}
                    className="rounded-[12px] bg-white p-5 shadow-md border border-black/5 hover:border-[#00A896]/40 transition"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-semibold text-[#002663]">
                        {o.title}
                      </h3>
                      <span className="text-[10px] font-bold uppercase tracking-wide rounded-[12px] bg-[#F39200]/15 border border-[#F39200]/30 text-[#002663] px-2 py-1">
                        Opportunity
                      </span>
                    </div>

                    <div className="mt-3 space-y-3">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#002663]/70">
                          <Icon kind="skills" />
                          Skills
                        </div>
                        <SkillsChips skills={o.skills} />
                      </div>

                      <div className="space-y-2 rounded-[12px] bg-[#F5F5F5] border border-black/5 p-4">
                        <p className="text-xs uppercase tracking-wide text-[#002663]/60 font-semibold">
                          What you’ll do
                        </p>
                        <p className="text-sm text-[#002663]/80 leading-relaxed">
                          {details.focus}
                        </p>
                        <ul className="list-disc pl-5 space-y-1 text-sm text-[#002663]/75">
                          {details.bullets.map((b) => (
                            <li key={b}>{b}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#002663]/70">
                          <Icon kind="employer" />
                          Employer
                        </div>
                        <p className="text-sm text-[#002663]/80 leading-relaxed">
                          {o.employer}
                        </p>
                      </div>

                      {o.duration ? (
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs font-semibold text-[#002663]/70">
                            <Icon kind="duration" />
                            Duration
                          </div>
                          <p className="text-sm text-[#002663]/80">
                            {o.duration}
                          </p>
                        </div>
                      ) : null}

                      {o.certificationTieIn ? (
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs font-semibold text-[#002663]/70">
                            <Icon kind="cert" />
                            Certification tie-in
                          </div>
                          <p className="text-sm text-[#002663]/80">
                            {o.certificationTieIn}
                          </p>
                        </div>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
