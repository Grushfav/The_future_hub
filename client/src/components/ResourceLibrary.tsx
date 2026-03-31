const NAVY = "#002663";
const ORANGE = "#F39200";

const cards = [
  {
    title: "Modern Resume",
    description: "Clean, professional layout for business and tech roles.",
    href: "/resources/samples/FutureHub_Modern_Resume.pdf",
  },
  {
    title: "Creative Resume",
    description: "Stylish design for creative fields like design, media, and communications.",
    href: "/resources/samples/FutureHub_Creative_Resume.pdf",
  },
  {
    title: "Sample Cover Letter",
    description: "Professional template for internships and entry-level jobs.",
    href: "/resources/samples/sample_cover_letter%20(1).pdf",
  },
  {
    title: "Interview Starter Sheet",
    description: "Practice common interview questions with space to draft answers.",
    href: "/resources/samples/interview_starter_sheet.pdf",
  },
] as const;

function PdfIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M7 3h8l4 4v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"
        fill={ORANGE + "1A"}
        stroke={NAVY}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M15 3v5h5"
        fill={ORANGE + "1A"}
        stroke={NAVY}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 16.5h7"
        stroke={NAVY}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M8.5 13h7"
        stroke={NAVY}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function ResourceLibrary() {
  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((it) => (
        <article
          key={it.title}
          className="rounded-[12px] bg-white p-5 shadow-md border border-black/5 hover:border-[#00A896]/50 transition flex flex-col gap-3"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="inline-flex items-center justify-center rounded-[12px] bg-[#F39200]/15 border border-[#F39200]/30 h-10 w-10">
                <PdfIcon />
              </span>
              <div className="min-w-0">
                <h3 className="font-[family-name:var(--font-heading)] font-bold text-[#002663]">
                  {it.title} <span className="text-[#002663]/60 text-xs">· PDF</span>
                </h3>
                <p className="text-sm text-[#002663]/75 mt-1">
                  {it.description}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-auto pt-1">
            <a
              href={it.href}
              download
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full rounded-[12px] bg-[#F39200] text-[#002663] px-4 py-2.5 text-sm font-semibold shadow-sm hover:brightness-105 transition"
            >
              Download PDF
              <span aria-hidden="true" className="text-base leading-none">
                →
              </span>
            </a>
          </div>
        </article>
      ))}
    </div>
  );
}
