import { Link } from "react-router-dom";
import StudentOnboardingSteps from "../components/StudentOnboardingSteps";
import { useAuth } from "../context/AuthContext";
import { displayNameFromEmail } from "../utils/displayName";
import heroImage from "../assets/hero_image.png";
import studentHighlightImg from "../assets/student__highlight.png";
import empHiImg from "../assets/emp_hi.png";
import careerToolsImg from "../assets/carrer_tools.png";

export default function Home() {
  const { user, loading } = useAuth();
  const greetingName = user ? displayNameFromEmail(user.email) : "";

  return (
    <div className="space-y-10">
      {!loading && user && (
        <div className="flex flex-col gap-4">
          <p className="text-xl md:text-2xl font-[family-name:var(--font-heading)] font-semibold text-[#F39200]">
            Hi, {greetingName}
          </p>
        </div>
      )}

      {/* Hero */}
      <section className="rounded-[12px] shadow-xl overflow-hidden relative">
        {/* Full-width hero image */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url(${heroImage})`,
            backgroundRepeat: "no-repeat",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
          aria-hidden="true"
        />

        {/* UWI navy → transparent overlay */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#002663]/90 via-[#002663]/45 to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 px-5 py-10 md:px-10 md:py-14 max-w-6xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-[12px] bg-white/10 border border-white/20 px-3 py-1 text-xs font-semibold text-[#F39200]">
            <span
              aria-hidden="true"
              className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/10"
            >
              ✦
            </span>
            Future Hub
          </div>

          <h1 className="mt-5 text-[48px] leading-[1.08] font-[family-name:var(--font-heading)] font-bold text-white">
            Connecting UWI Students with Career Opportunities
          </h1>

          <p
            className="text-[20px] text-white/70 mt-4 max-w-3xl"
            style={{ fontFamily: '"Open Sans", var(--font-body)' }}
          >
            From Classroom to Career!
          </p>

          <div className="flex flex-wrap gap-4 pt-7">
            <Link
              to="/opportunities"
              className="rounded-[12px] bg-[#F39200] text-[#002663] px-7 py-3 font-semibold shadow-md hover:bg-[#D97A00] transition"
            >
              Explore Opportunities
            </Link>
            <Link
              to="/student/profile?tab=academic"
              className="rounded-[12px] bg-[#002663] text-white px-7 py-3 font-semibold shadow-md hover:bg-[#001a4a] transition"
            >
              Build Your Profile
            </Link>
          </div>
        </div>
      </section>

      {/* What Future Hub is & what it offers */}
      <section
        className="rounded-[12px] bg-[#F5F5F5] p-6 md:p-10 shadow-md border border-black/5"
        aria-labelledby="home-platform-heading"
      >
        <div className="max-w-6xl mx-auto">
          <p className="text-xs uppercase tracking-wide text-[#F39200] font-semibold">
            The platform
          </p>
          <h2
            id="home-platform-heading"
            className="mt-2 text-[28px] md:text-[32px] font-bold text-[#002663] leading-tight font-[family-name:var(--font-heading)]"
          >
            What Future Hub is?
          </h2>
          <p className="text-[16px] text-[#002663]/80 mt-4 max-w-3xl leading-relaxed">
            Future Hub is UWI&apos;s career bridge: one place where{" "}
            <strong className="text-[#002663] font-semibold">students</strong>,{" "}
            <strong className="text-[#002663] font-semibold">industry mentors</strong>, and{" "}
            <strong className="text-[#002663] font-semibold">employers</strong> connect.
            Build a strong profile, explore opportunities, learn from mentors, and use
            practical tools — from resumes to interview prep — with chat support when you
            need it.
          </p>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {[
              {
                title: "For students",
                blurb:
                  "Prepare for work and stand out to employers with profiles, mentors, and resources.",
                items: [
                  "Academic profile, resume upload, and skill signals",
                  "Mentor gallery with intro videos and mentor requests",
                  "Opportunities board and career toolkit (PDFs)",
                  "Trends, tools & credentials — plus floating chat support",
                ],
                cta: { to: "/student/profile?tab=academic", label: "Let's get started" },
              },
              {
                title: "For mentors",
                blurb:
                  "Share your story and support the next generation — without leaving the platform.",
                items: [
                  "Profile editor: photo, bio, industry, and intro video",
                  "Public gallery card students can discover",
                  "Mentee requests and messaging via chat",
                ],
                cta: { to: "/mentor/profile", label: "Lets help a student" },
              },
              {
                title: "For employers",
                blurb:
                  "Reach career-ready UWI talent and share roles in one workflow.",
                items: [
                  "Post internships, jobs, and workshops",
                  "Search and filter student candidates",
                  "Partner visibility alongside mentorship culture",
                ],
                cta: { to: "/org/postings", label: "Let's grow together" },
              },
            ].map((col) => (
              <div
                key={col.title}
                className="rounded-[12px] bg-white border border-black/5 p-5 md:p-6 shadow-sm flex flex-col h-full"
              >
                <h3 className="text-lg font-bold text-[#002663] font-[family-name:var(--font-heading)]">
                  {col.title}
                </h3>
                <p className="text-sm text-[#002663]/70 mt-2 leading-relaxed">{col.blurb}</p>
                <ul className="mt-4 space-y-2.5 text-sm text-[#002663]/90 flex-1">
                  {col.items.map((line) => (
                    <li key={line} className="flex gap-2">
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F39200]"
                        aria-hidden
                      />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  to={col.cta.to}
                  className="mt-5 inline-flex justify-center rounded-[12px] bg-[#002663] text-white px-4 py-2.5 text-sm font-semibold hover:bg-[#001a4a] transition"
                >
                  {col.cta.label} →
                </Link>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3 justify-center">
            <Link
              to="/mentors"
              className="rounded-[12px] border border-[#002663]/25 bg-white px-5 py-2.5 text-sm font-semibold text-[#002663] hover:border-[#F39200]/50 transition"
            >
              Browse mentor gallery
            </Link>
            <Link
              to="/resources"
              className="rounded-[12px] border border-[#002663]/25 bg-white px-5 py-2.5 text-sm font-semibold text-[#002663] hover:border-[#F39200]/50 transition"
            >
              Career toolkit
            </Link>
            <Link
              to="/about"
              className="rounded-[12px] border border-[#002663]/25 bg-white px-5 py-2.5 text-sm font-semibold text-[#002663] hover:border-[#F39200]/50 transition"
            >
              About Future Hub
            </Link>
          </div>
        </div>
      </section>

      {/* Student Highlights */}
      <section className="rounded-[12px] bg-white p-6 md:p-10 shadow-md border border-black/5">
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          {/* Image on the left */}
          <div className="relative rounded-[12px] overflow-hidden border border-black/5 bg-[#F5F5F5]">
            <img
              src={studentHighlightImg}
              alt="Student using Future Hub profile"
              className="w-full h-[320px] md:h-[360px] object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#002663]/25 via-transparent to-transparent" />
          </div>

          {/* Text on the right */}
          <div>
            <h2 className="text-[#002663] text-[32px] font-bold leading-tight">
              Your Profile, Your Future
            </h2>

            <ul className="mt-5 space-y-4 text-[#002663]/90">
              {["Upload resume", "Showcase skills", "Connect with mentors"].map(
                (label) => (
                  <li key={label} className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#F39200]/15 border border-[#F39200]/30 text-[#F39200] font-bold">
                      ✓
                    </span>
                    <span className="text-[16px]">{label}</span>
                  </li>
                )
              )}
            </ul>

            <Link
              to="/student/profile?tab=academic"
              className="mt-6 inline-flex items-center justify-center rounded-[12px] bg-[#F39200] text-[#002663] px-7 py-3 font-semibold shadow-sm hover:bg-[#D97A00] transition"
            >
              Start Your Profile
            </Link>
          </div>
        </div>
      </section>

      {/* Your journey */}
      <StudentOnboardingSteps />

      

      {/* Career Toolkit */}
      <section className="rounded-[12px] bg-white p-6 md:p-10 shadow-md border border-black/5">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-[#002663] text-[32px] font-bold leading-tight">
            Your Career Toolkit
          </h2>
          <p className="text-[#002663]/70 text-[16px] mt-3 max-w-2xl">
            Download templates and guides to help you apply with confidence.
          </p>

          {/* Image preview */}
          <div className="mt-7 rounded-[12px] overflow-hidden border border-black/5 bg-[#F5F5F5]">
            <img
              src={careerToolsImg}
              alt="Career toolkit preview"
              className="w-full h-[220px] md:h-[260px] object-cover"
            />
          </div>

          {/* 3-column grid of document cards */}
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {[
              {
                label: "Resume Templates",
                icon: (
                  <svg
                    viewBox="0 0 24 24"
                    className="h-7 w-7 text-[#002663]"
                    aria-hidden="true"
                  >
                    <path
                      fill="currentColor"
                      d="M7 2h8l4 4v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2m8 1.5V7h3.5L15 3.5M8 11h8v2H8v-2m0 4h8v2H8v-2Z"
                    />
                  </svg>
                ),
              },
              {
                label: "Cover Letter Guides",
                icon: (
                  <svg
                    viewBox="0 0 24 24"
                    className="h-7 w-7 text-[#002663]"
                    aria-hidden="true"
                  >
                    <path
                      fill="currentColor"
                      d="M20 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2m0 16H4V6h16v14M7 9h10v2H7V9m0 4h7v2H7v-2Z"
                    />
                  </svg>
                ),
              },
              {
                label: "Interview Prep Tips",
                icon: (
                  <svg
                    viewBox="0 0 24 24"
                    className="h-7 w-7 text-[#002663]"
                    aria-hidden="true"
                  >
                    <path
                      fill="currentColor"
                      d="M12 2a7 7 0 0 0-7 7c0 1.3.37 2.5 1 3.53V22l6-3 6 3v-9.47c.63-1.03 1-2.23 1-3.53a7 7 0 0 0-7-7m-1 6h2v2h-2V8m0 4h2v2h-2v-2Z"
                    />
                  </svg>
                ),
              },
            ].map((doc) => (
              <div
                key={doc.label}
                className="rounded-[12px] bg-[#F5F5F5] border border-black/5 p-5 flex flex-col items-center text-center"
              >
                {doc.icon}
                <div className="mt-3 font-semibold text-[#002663]">
                  {doc.label}
                </div>
              </div>
            ))}
          </div>

          {/* CTA full width */}
          <Link
            to="/resources"
            className="mt-6 w-full inline-flex items-center justify-center rounded-[12px] bg-[#F39200] text-[#002663] px-7 py-4 font-bold hover:bg-[#D97A00] transition"
          >
            Download Resources
          </Link>
        </div>
      </section>
      

      {/* Opportunities Preview */}
      <section className="rounded-[12px] bg-[#F5F5F5] p-6 md:p-10 shadow-md border border-black/5">
        <p className="text-xs uppercase tracking-wide text-[#F39200] font-semibold">
          Opportunities Preview
        </p>
        <h2 className="mt-2 text-[32px] font-bold text-[#002663] leading-tight">
          Browse Featured Opportunities
        </h2>
        <p className="text-[16px] text-[#002663]/70 mt-3 max-w-2xl">
          A quick snapshot of roles students can explore right now.
        </p>

        <div className="mt-7 grid gap-4 sm:grid-cols-2">
          {[
            {
              title: "Junior Web Developer (Internship)",
              category: "Tech & Data",
              duration: "3–6 months",
              skills: ["HTML", "CSS", "JavaScript", "React"],
            },
            {
              title: "Data Analyst Assistant",
              category: "Tech & Data",
              duration: "Full-time entry level",
              skills: ["Excel", "SQL", "Python", "Power BI"],
            },
            {
              title: "Marketing & Social Media Assistant",
              category: "Creative & Communication",
              duration: "Contract / Part-time",
              skills: ["Canva", "Content writing", "Analytics"],
            },
            {
              title: "Research Assistant (STEM)",
              category: "STEM & Sustainability",
              duration: "4–8 months",
              skills: ["Lab techniques", "Data collection", "Report writing"],
            },
          ].map((o) => (
            <div
              key={o.title}
              className="rounded-[12px] bg-white border border-[#002663]/25 p-5 flex flex-col gap-4"
            >
              <h3 className="font-bold text-[#002663] text-[16px]">
                {o.title}
              </h3>

              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center rounded-full bg-[#F39200]/15 border border-[#F39200]/30 px-3 py-1 text-xs font-semibold text-[#F39200]">
                  Category: {o.category}
                </span>
                <span className="inline-flex items-center rounded-full bg-[#F39200]/15 border border-[#F39200]/30 px-3 py-1 text-xs font-semibold text-[#F39200]">
                  Duration: {o.duration}
                </span>
                {o.skills.map((s) => (
                  <span
                    key={s}
                    className="inline-flex items-center rounded-full bg-[#F39200]/15 border border-[#F39200]/30 px-3 py-1 text-xs font-semibold text-[#F39200]"
                  >
                    {s}
                  </span>
                ))}
              </div>

              <div className="mt-auto">
                <Link
                  to="/opportunities"
                  className="inline-flex items-center justify-center rounded-[10px] bg-[#002663] text-white px-3 py-2 text-xs font-semibold hover:bg-[#001a4a] transition"
                >
                  View Details →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
      {/* Employer Highlights */}
      <section className="rounded-[12px] bg-[#F5F5F5] p-6 md:p-10 shadow-md border border-black/5">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-[#002663] text-[36px] font-bold leading-tight">
            Hire UWI Talent
          </h2>
          <p className="text-[#002663]/70 text-[18px] mt-3">
            Connect with career-ready students
          </p>

          {/* Centered handshake image */}
          <div className="mt-7 relative mx-auto max-w-3xl rounded-[12px] overflow-hidden border border-black/5 bg-white">
            <img
              src={empHiImg}
              alt="Employer handshake"
              className="w-full h-[260px] md:h-[320px] object-cover"
            />
            <div className="absolute inset-0 bg-[#002663]/10" aria-hidden="true" />
          </div>

          {/* Logos below (sample text badges) */}
          <div className="flex flex-wrap justify-center gap-4 mt-6">
            {["NCB", "Digicel", "GraceKennedy", "SMART Solutions"].map(
              (logo) => (
                <span
                  key={logo}
                  className="inline-flex items-center justify-center rounded-[12px] bg-white border border-black/5 px-6 py-2 text-[#002663] font-semibold"
                >
                  {logo}
                </span>
              )
            )}
          </div>

          <Link
            to="/org/postings"
            className="mt-7 inline-flex items-center justify-center rounded-[12px] bg-[#002663] text-white px-8 py-3 font-bold shadow-sm hover:bg-[#001a4a] transition"
          >
            Post an Opportunity
          </Link>
        </div>
      </section>

      {/* About */}
      <section className="rounded-[12px] bg-white p-6 md:p-8 shadow-md border border-black/5">
        <p className="text-xs uppercase tracking-wide text-[#F39200] font-semibold">
          About Future Hub
        </p>
        <h2 className="mt-2 text-2xl font-[family-name:var(--font-heading)] font-bold text-[#002663]">
          UWI’s career bridge — from campus to career.
        </h2>
        <p className="text-sm text-[#002663]/75 mt-3 leading-relaxed max-w-3xl">
          Future Hub is UWI’s career bridge — connecting students, mentors, and
          employers to build pathways from campus to career.
        </p>
        <div className="mt-4">
          <Link
            to="/about"
            className="inline-flex items-center justify-center rounded-[12px] bg-[#002663] text-white px-5 py-3 text-sm font-semibold hover:brightness-110 transition"
          >
            Learn more about us →
          </Link>
        </div>
      </section>
    </div>
  );
}
