import { Link } from "react-router-dom";

const ORANGE = "#F39200";

export default function AboutUs() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-[family-name:var(--font-heading)] font-bold text-[#002663]">
          About Future Hub
        </h1>
        <p className="text-[#002663]/75 mt-1">
          Future Hub is UWI&apos;s career bridge — connecting students, mentors,
          and employers to build pathways from campus to career.
        </p>
      </div>

      <section className="rounded-[12px] bg-white p-6 shadow-md border border-black/5 space-y-4">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#F39200]/15 border border-[#F39200]/30">
            <span
              className="block h-3 w-3 rounded-full"
              style={{ background: ORANGE }}
            />
          </span>
          <div>
            <h2 className="font-[family-name:var(--font-heading)] font-bold text-[#002663] text-lg">
              Our vision
            </h2>
            <p className="text-sm text-[#002663]/75 mt-1 leading-relaxed">
              We believe career readiness is built through practical resources,
              mentorship, and real opportunities. The platform helps students
              package their skills and connect with people who can guide their
              next step.
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              title: "Students",
              body: "Upload resumes, build profiles, and request mentor support.",
              to: "/student/profile?tab=academic",
            },
            {
              title: "Mentors",
              body: "Share your 1-minute intro and connect with mentees.",
              to: "/mentor/profile",
            },
            {
              title: "Employers",
              body: "Post roles and search student candidates by skills.",
              to: "/org/postings",
            },
          ].map((c) => (
            <div
              key={c.title}
              className="rounded-[12px] bg-[#F5F5F5] border border-black/5 p-4"
            >
              <h3 className="font-semibold text-[#002663]">{c.title}</h3>
              <p className="text-sm text-[#002663]/75 mt-2 leading-relaxed">
                {c.body}
              </p>
              <Link
                to={c.to}
                className="inline-flex items-center mt-4 rounded-[12px] bg-[#002663] text-white px-4 py-2 text-xs font-semibold hover:brightness-110 transition"
              >
                Get started →
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

