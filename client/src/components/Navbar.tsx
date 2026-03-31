import { NavLink, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import appLogo from "../assets/The_future_logo.png";

const SOCIAL = {
  facebook: "https://www.facebook.com/groups/2455575298222475/",
  instagram: "https://www.instagram.com/the_future_hub_/",
  tiktok:
    "https://www.tiktok.com/@the.future.hub8?is_from_webapp=1&sender_device=pc",
  linkedin: "https://www.linkedin.com/groups/17858034/",
} as const;

function SocialIconFacebook({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden>
      <path
        fill="currentColor"
        d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.952 10.125 11.858v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"
      />
    </svg>
  );
}

function SocialIconInstagram({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden>
      <path
        fill="currentColor"
        d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.498 2.913.558 1.28.06 1.687.072 4.946.072s3.668-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.338 1.384-2.126.296-.765.498-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.648.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"
      />
    </svg>
  );
}

function SocialIconTikTok({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden>
      <path
        fill="currentColor"
        d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"
      />
    </svg>
  );
}

function SocialIconLinkedIn({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden>
      <path
        fill="currentColor"
        d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.6 0 4.264 2.37 4.264 5.455v6.286zM5.337 7.433c-1.084 0-1.959-.88-1.959-1.959s.875-1.959 1.959-1.959c1.08 0 1.958.88 1.958 1.959s-.878 1.959-1.958 1.959zM7.119 20.452H3.556V9h3.563v11.452z"
      />
    </svg>
  );
}

const publicLinks = [
  { to: "/", label: "Home" },
  { to: "/industry-trends", label: "Trends, Tools & Credentials" },
  { to: "/mentors", label: "Mentors" },
  { to: "/resources", label: "Resource" },
  { to: "/opportunities", label: "Opportunities" },
];

function getVisiblePublicLinks(role: string | undefined) {
  if (role === "mentor") {
    // Mentor view: hide Opportunities + Resource Library.
    return publicLinks.filter(
      (l) => l.to !== "/opportunities" && l.to !== "/resources"
    );
  }
  if (role === "organization") {
    // Organization view: hide Opportunities + Trends + Resource Library.
    return publicLinks.filter(
      (l) =>
        l.to !== "/opportunities" &&
        l.to !== "/industry-trends" &&
        l.to !== "/resources"
    );
  }
  return publicLinks;
}

function roleLinks(role: string | undefined) {
  if (role === "student") {
    return [{ to: "/student/profile?tab=academic", label: "Profile" }];
  }
  if (role === "mentor") {
    return [
      { to: "/mentor/profile", label: "Profile editor" },
      { to: "/mentor/mentees", label: "Mentee management" },
    ];
  }
  if (role === "organization") {
    return [
      { to: "/org/candidates", label: "Candidate search" },
      { to: "/org/postings", label: "Postings" },
    ];
  }
  return [];
}

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `block w-full rounded-[12px] px-3 py-2 text-sm font-medium transition text-left ${
    isActive
      ? "bg-[#002663] text-white shadow-sm"
      : "text-[#002663] hover:bg-[#002663]/5"
  }`;

export default function Navbar() {
  const { user, loading, logout, previewLogin } = useAuth();
  const extra = roleLinks(user?.role);
  const visiblePublic = getVisiblePublicLinks(user?.role);
  const homeLink = visiblePublic.find((l) => l.to === "/");
  const otherPublic = visiblePublic.filter((l) => l.to !== "/");

  return (
    <aside className="sticky top-0 z-40 flex w-full flex-col border-b border-black/5 bg-white/95 backdrop-blur-md shadow-sm md:h-screen md:min-h-screen md:w-56 md:flex-col md:shrink-0 md:border-b-0 md:border-r md:border-black/5">
      <div className="flex flex-col overflow-y-auto p-4 max-h-[60vh] md:flex-1 md:max-h-none">
        <Link to="/" className="mb-6 flex flex-col gap-2 items-center text-center">
          <img
            src={appLogo}
            alt=""
            className="h-[93px] w-[93px] rounded-[12px] shadow-md object-contain"
            width={94}
            height={94}
          />
          <div>
            <p className="font-[family-name:var(--font-heading)] font-bold text-[#002663] leading-tight">
              The Future Hub
            </p>
            <p className="text-xs text-[#002663]/60">UWI Career Bridge</p>
          </div>
        </Link>

        <nav className="flex flex-col gap-1">
          {homeLink && (
            <NavLink
              key={homeLink.to}
              to={homeLink.to}
              className={linkClass}
              end={true}
            >
              {homeLink.label}
            </NavLink>
          )}
          {extra.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
          {otherPublic.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass} end={false}>
              {l.label}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="border-t border-black/5 p-4 space-y-4">
        <div className="flex flex-col gap-2">
          {!loading && !user && (
            <NavLink
              to="/login"
              className="rounded-[12px] bg-[#F39200] text-[#002663] px-3 py-2 text-sm font-semibold text-center shadow-sm hover:brightness-105"
            >
              Login
            </NavLink>
          )}
          {user && (
            <>
              <span className="text-xs text-[#002663]/70 break-all">{user.email}</span>
              <NavLink
                to="/dashboard"
                className="rounded-[12px] border border-[#002663]/20 px-3 py-2 text-sm text-[#002663] text-center"
              >
                Dashboard
              </NavLink>
              <button
                type="button"
                onClick={() => logout()}
                className="text-sm text-[#002663]/80 hover:underline text-left"
              >
                Log out
              </button>
            </>
          )}
        </div>

        <div className="flex flex-col gap-2 text-xs text-[#002663]/80">
          <span className="font-medium">Preview role (mock):</span>
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              className="rounded-[12px] bg-[#F5F5F5] border border-black/10 px-2 py-1.5 text-left hover:border-[#00A896]"
              onClick={() => previewLogin("student")}
            >
              Student
            </button>
            <button
              type="button"
              className="rounded-[12px] bg-[#F5F5F5] border border-black/10 px-2 py-1.5 text-left hover:border-[#00A896]"
              onClick={() => previewLogin("mentor")}
            >
              Mentor
            </button>
            <button
              type="button"
              className="rounded-[12px] bg-[#F5F5F5] border border-black/10 px-2 py-1.5 text-left hover:border-[#00A896]"
              onClick={() => previewLogin("organization")}
            >
              Organization
            </button>
          </div>
        </div>

        <div className="pt-1">
          <p className="text-xs font-semibold text-[#002663] mb-3">
            Follow us
          </p>
          <div className="flex flex-wrap items-center justify-start gap-3">
            <a
              href={SOCIAL.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#002663] hover:text-[#F39200] transition"
              aria-label="The Future Hub on Facebook"
            >
              <SocialIconFacebook className="h-6 w-6" />
            </a>
            <a
              href={SOCIAL.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#002663] hover:text-[#F39200] transition"
              aria-label="The Future Hub on Instagram"
            >
              <SocialIconInstagram className="h-6 w-6" />
            </a>
            <a
              href={SOCIAL.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#002663] hover:text-[#F39200] transition"
              aria-label="The Future Hub on TikTok"
            >
              <SocialIconTikTok className="h-6 w-6" />
            </a>
            <a
              href={SOCIAL.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#002663] hover:text-[#F39200] transition"
              aria-label="The Future Hub on LinkedIn"
            >
              <SocialIconLinkedIn className="h-6 w-6" />
            </a>
          </div>
        </div>
      </div>
    </aside>
  );
}
