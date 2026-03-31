import ResourceLibrary from "../components/ResourceLibrary";

export default function ResourceLibraryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-[family-name:var(--font-heading)] font-bold text-[#003366]">
          Resource Library
        </h1>
        <p className="text-[#003366]/75 mt-1">
          Download templates and guides to prepare for your career journey.
        </p>
      </div>
      <ResourceLibrary />
    </div>
  );
}
