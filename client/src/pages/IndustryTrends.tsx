import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { apiGet } from "../api";

type TrendRow = {
  id: number;
  industry_name: string;
  growth_indicator: number;
  report_summary: string;
};

type Certification = {
  name: string;
  focusArea: string;
  provider: string;
  prepTime: string;
  url: string;
};

type PrepTool = {
  name: string;
  description: string;
  ctaLabel: string;
};

const CERTS: Certification[] = [
  {
    name: "Google Career Certificates",
    focusArea: "Data Analytics, UX Design, IT Support",
    provider: "Coursera",
    prepTime: "3–6 months",
    url: "https://www.coursera.org/google-career-certificates",
  },
  {
    name: "CompTIA Security+",
    focusArea: "Cybersecurity fundamentals",
    provider: "CompTIA",
    prepTime: "2–4 months",
    url: "https://www.comptia.org/certifications/security",
  },
  {
    name: "PMP (Project Management Professional)",
    focusArea: "Project leadership & planning",
    provider: "PMI",
    prepTime: "4–6 months",
    url: "https://www.pmi.org/certifications/project-management-pmp",
  },
  {
    name: "AWS Certified Cloud Practitioner",
    focusArea: "Cloud computing basics",
    provider: "Amazon Web Services",
    prepTime: "2–3 months",
    url: "https://aws.amazon.com/certification/certified-cloud-practitioner/",
  },
  {
    name: "Microsoft Azure Fundamentals",
    focusArea: "Cloud services & deployment basics",
    provider: "Microsoft Learn",
    prepTime: "1–2 months",
    url: "https://learn.microsoft.com/en-us/certifications/azure-fundamentals/",
  },
  {
    name: "LinkedIn Skill Badges",
    focusArea: "AI, Excel, Communication",
    provider: "LinkedIn Learning",
    prepTime: "1–4 weeks",
    url: "https://www.linkedin.com/learning/skill-badges",
  },
];

const PREP_TOOLS: PrepTool[] = [
  {
    name: "Resume Builder",
    description:
      "Auto-format resumes with a clean UWI-style layout and export to PDF (prototype).",
    ctaLabel: "Use resume templates",
  },
  {
    name: "Interview Simulator",
    description:
      "Practice with AI-generated questions and feedback based on your target role (prototype).",
    ctaLabel: "Practice interviews",
  },
  {
    name: "Aptitude Tests",
    description:
      "Logical reasoning, verbal, and numerical tests with feedback (prototype).",
    ctaLabel: "Take aptitude checks",
  },
  {
    name: "Networking Events Calendar",
    description:
      "Local and virtual events so students can meet employers and mentors.",
    ctaLabel: "Browse resources",
  },
  {
    name: "Industry Reports Library",
    description:
      "Curated PDFs on Jamaican and global job market trends (prototype).",
    ctaLabel: "Open library",
  },
];

function Icon({
  kind,
}: {
  kind:
    | "ai"
    | "skills"
    | "remote"
    | "sustainability"
    | "cert"
    | "tools"
    | "spotlight"
    | "footer";
}) {
  const common = {
    width: 22,
    height: 22,
    viewBox: "0 0 24 24",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
  };

  const stroke = "#002663";
  const fill = "rgba(0, 168, 150, 0.18)";

  switch (kind) {
    case "ai":
      return (
        <svg {...common} aria-hidden="true">
          <path
            d="M8 9V7a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M7 10h10a2 2 0 0 1 2 2v4a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4v-4a2 2 0 0 1 2-2Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M10 14h4M12 12v4"
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case "skills":
      return (
        <svg {...common} aria-hidden="true">
          <path
            d="M7 7h10v4H7V7Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M6 13h12v4H6v-4Z"
            fill={fill}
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
    case "remote":
      return (
        <svg {...common} aria-hidden="true">
          <path
            d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H8l-4 3V6Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M8 10h8M8 13h5"
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case "sustainability":
      return (
        <svg {...common} aria-hidden="true">
          <path
            d="M12 21s7-4.5 7-11a7 7 0 1 0-14 0c0 6.5 7 11 7 11Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M12 8v5l3 2"
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case "cert":
      return (
        <svg {...common} aria-hidden="true">
          <path
            d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.8"
          />
          <path
            d="M8 12h8M8 15h6"
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case "tools":
      return (
        <svg {...common} aria-hidden="true">
          <path
            d="M14.5 6.5a4 4 0 0 1-5.7 5.7L4 17l2 2 4.8-4.8a4 4 0 0 1 5.7-5.7l-2 2Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "spotlight":
      return (
        <svg {...common} aria-hidden="true">
          <path
            d="M12 2a10 10 0 1 0 10 10"
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M12 7a5 5 0 1 0 5 5"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case "footer":
      return (
        <svg {...common} aria-hidden="true">
          <path
            d="M12 17l-5 3V6l5-3 5 3v14l-5-3Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

function trendIconFor(name: string) {
  const n = name.toLowerCase();
  if (n.includes("ai")) return "ai";
  if (n.includes("skill") || n.includes("transfer")) return "skills";
  if (n.includes("remote") || n.includes("hybrid")) return "remote";
  if (n.includes("sustain") || n.includes("ethic")) return "sustainability";
  return "tools";
}

export default function IndustryTrends() {
  const [data, setData] = useState<TrendRow[]>([]);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    apiGet<TrendRow[]>("/trends")
      .then(setData)
      .catch(() => setErr("Could not load trends."));
  }, []);

  const trends2026 = useMemo(() => {
    const wanted = new Set([
      "AI-Powered Workplaces",
      "Transferable Skills Over Degrees",
      "Remote & Hybrid Work Strategies",
      "Sustainability & Ethics",
    ]);
    const rows = data.filter((d) => wanted.has(d.industry_name));
    return rows.length ? rows : data;
  }, [data]);

  const spotlight = CERTS.find((c) => c.name.includes("AWS")) || CERTS[0];

  return (
    <div className="space-y-6">
      <div
        className="rounded-[12px] p-6 md:p-8 text-white shadow-xl overflow-hidden relative"
        style={{
          background:
            "linear-gradient(120deg, #002663 0%, #F39200 55%, #002663 100%)",
        }}
      >
        <div className="max-w-4xl">
          <div className="inline-flex items-center gap-2 rounded-[12px] bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-[#F39200]">
            <Icon kind="spotlight" />
              Trends, Tools & Credentials
          </div>
          <h1 className="mt-3 text-2xl md:text-3xl font-[family-name:var(--font-heading)] font-bold">
            Stay Ahead of the Curve — Explore Trends, Certifications & Career Prep
          </h1>
          <p className="mt-3 text-white/90 max-w-3xl">
            Key Industry Trends for 2026 — plus globally recognized credentials and
            career prep tools that help you turn learning into hiring outcomes.
          </p>
        </div>
      </div>

      {err && (
        <p className="text-sm text-red-600 bg-red-50 rounded-[12px] px-4 py-2">
          {err}
        </p>
      )}

      {!err && (
        <div className="grid gap-4 lg:grid-cols-3">
              <div className="rounded-[12px] bg-white p-5 shadow-md border border-black/5 space-y-4">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#00A896]/15 border border-[#00A896]/30">
                <Icon kind="tools" />
              </span>
              <div className="min-w-0">
                <h2 className="font-[family-name:var(--font-heading)] font-bold text-[#002663] text-lg">
                  Industry Trends (2026)
                </h2>
                <p className="text-sm text-[#002663]/70 mt-1">
                  These trends are reshaping how students prepare for the workforce:
                </p>
              </div>
            </div>

            <ul className="space-y-3">
              {trends2026.map((t) => (
                <li
                  key={t.id}
                  className="rounded-[12px] bg-[#F5F5F5] border border-black/5 p-4 space-y-2"
                >
                  <div className="flex items-start gap-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-white border border-[#002663]/10">
                      <Icon kind={trendIconFor(t.industry_name) as any} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-[#002663]">
                        {t.industry_name}
                      </p>
                      <p className="text-sm text-[#002663]/75 mt-1 leading-relaxed">
                        {t.report_summary}
                      </p>
                    </div>
                  </div>
                  <Link
                    to="/resources"
                    className="inline-flex items-center rounded-[12px] bg-white border border-[#002663]/15 px-3 py-2 text-xs font-semibold text-[#002663] hover:border-[#00A896]/50"
                  >
                    Explore resources →
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[12px] bg-white p-5 shadow-md border border-black/5 space-y-4">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#F39200]/15 border border-[#F39200]/30">
                <Icon kind="cert" />
              </span>
              <div className="min-w-0">
                <h2 className="font-[family-name:var(--font-heading)] font-bold text-[#002663] text-lg">
                  Certifications
                </h2>
                <p className="text-sm text-[#002663]/70 mt-1">
                  Recommended certifications & standards that align with hiring demand:
                </p>
              </div>
            </div>

            <ul className="space-y-3">
              {CERTS.map((c) => (
                <li
                  key={c.name}
                  className="rounded-[12px] bg-[#F5F5F5] border border-black/5 p-4 flex flex-col space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#002663]">
                        {c.name}
                      </p>
                      <p className="text-xs text-[#002663]/60 mt-1">
                        {c.focusArea}
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center rounded-[12px] bg-[#F39200]/30 text-[#002663] px-2 py-1 text-[11px] font-semibold">
                      {c.prepTime}
                    </span>
                  </div>
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex w-full justify-center items-center rounded-[12px] bg-[#002663] text-white px-3 py-2 text-xs font-semibold hover:brightness-105 mt-auto"
                  >
                    Learn from {c.provider} →
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[12px] bg-white p-5 shadow-md border border-black/5 space-y-4">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#00A896]/15 border border-[#00A896]/30">
                <Icon kind="tools" />
              </span>
              <div className="min-w-0">
              <h2 className="font-[family-name:var(--font-heading)] font-bold text-[#002663] text-lg">
                  Career Prep
                </h2>
              <p className="text-sm text-[#002663]/70 mt-1">
                  Build confidence and readiness with practical tools:
                </p>
              </div>
            </div>

            <ul className="space-y-3">
              {PREP_TOOLS.map((t) => (
                <li
                  key={t.name}
                  className="rounded-[12px] bg-[#F5F5F5] border border-black/5 p-4 space-y-2"
                >
                  <p className="font-semibold text-[#002663]">{t.name}</p>
                  <p className="text-sm text-[#002663]/75 leading-relaxed">
                    {t.description}
                  </p>
                  <Link
                    to="/resources"
                    className="inline-flex items-center rounded-[12px] bg-white border border-[#002663]/15 px-3 py-2 text-xs font-semibold text-[#002663] hover:border-[#00A896]/50 w-full justify-center"
                  >
                    {t.ctaLabel} →
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <section className="rounded-[12px] bg-white p-6 md:p-8 shadow-md border border-black/5">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-wide text-[#00A896] font-semibold">
              Certification of the Month
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-heading)] font-bold text-[#002663] text-2xl">
              {spotlight.name}
            </h2>
            <p className="text-sm text-[#002663]/75 mt-2">
              Start with cloud fundamentals and build a strong base for future
              engineering, security, and data careers.
            </p>
          </div>
          <div className="flex gap-3 flex-wrap">
            <a
              href={spotlight.url}
              target="_blank"
              rel="noreferrer"
              className="rounded-[12px] bg-[#F39200] text-[#002663] px-5 py-3 text-sm font-semibold shadow-sm hover:brightness-105"
            >
              View certification →
            </a>
            <Link
              to="/resources"
              className="rounded-[12px] border border-[#002663]/20 px-5 py-3 text-sm font-semibold text-[#002663] hover:bg-[#002663]/5"
            >
              Get prep resources →
            </Link>
          </div>
        </div>
      </section>

      <footer className="rounded-[12px] bg-[#F5F5F5] p-6 shadow-md border border-black/5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h3 className="font-[family-name:var(--font-heading)] font-bold text-[#002663] text-lg">
              Resources for Success
            </h3>
            <p className="text-sm text-[#002663]/70 mt-1">
              Quick links to help you take the next step.
            </p>
          </div>
          <div className="flex gap-3 flex-wrap">
            <Link
              to="/resources"
                className="inline-flex items-center gap-2 rounded-[12px] bg-white border border-black/5 px-4 py-2 text-sm font-semibold text-[#002663] hover:border-[#00A896]/50"
            >
              <Icon kind="footer" />
              Library
            </Link>
            <Link
              to="/mentors"
                className="inline-flex items-center gap-2 rounded-[12px] bg-white border border-black/5 px-4 py-2 text-sm font-semibold text-[#002663] hover:border-[#00A896]/50"
            >
              <Icon kind="footer" />
              Mentors
            </Link>
            <Link
              to="/opportunities"
                className="inline-flex items-center gap-2 rounded-[12px] bg-white border border-black/5 px-4 py-2 text-sm font-semibold text-[#002663] hover:border-[#00A896]/50"
            >
              <Icon kind="footer" />
              Opportunities
            </Link>
            <Link
              to="/login"
                className="inline-flex items-center gap-2 rounded-[12px] bg-[#002663] text-white px-4 py-2 text-sm font-semibold hover:brightness-105"
            >
              <Icon kind="footer" />
              Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
