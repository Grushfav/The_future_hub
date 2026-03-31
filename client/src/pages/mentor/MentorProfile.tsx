import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { apiPatch } from "../../api";

export default function MentorProfile() {
  const { profile, refreshProfile, user } = useAuth();
  const [bio, setBio] = useState("");
  const [organization, setOrganization] = useState("");
  const [video_url, setVideoUrl] = useState("");
  const [photo_url, setPhotoUrl] = useState("");
  const [industry, setIndustry] = useState("");
  const [saved, setSaved] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setBio(profile.bio || "");
      setOrganization(profile.organization || "");
      setVideoUrl(profile.video_url || "");
      setPhotoUrl(profile.photo_url || "");
      setIndustry(profile.industry || "");
    }
  }, [profile]);

  useEffect(() => {
    if (!photoFile) {
      setPhotoPreview(null);
      return;
    }
    const url = URL.createObjectURL(photoFile);
    setPhotoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photoFile]);

  useEffect(() => {
    if (!videoFile) {
      setVideoPreview(null);
      return;
    }
    const url = URL.createObjectURL(videoFile);
    setVideoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [videoFile]);

  async function save(e: React.FormEvent) {
    e.preventDefault();

    const token = localStorage.getItem("fh_token");
    const authHeader: Record<string, string> = token
      ? { Authorization: `Bearer ${token}` }
      : {};

    let uploadedPhotoUrl: string | null = null;
    let uploadedVideoUrl: string | null = null;

    if (photoFile || videoFile) {
      const form = new FormData();
      if (photoFile) form.append("photo", photoFile);
      if (videoFile) form.append("video", videoFile);

      const res = await fetch("/api/profile/media", {
        method: "POST",
        headers: authHeader,
        body: form,
      });
      if (!res.ok) {
        throw new Error(await res.text());
      }
      const data = (await res.json()) as {
        photo_url: string | null;
        video_url: string | null;
      };
      uploadedPhotoUrl = data.photo_url;
      uploadedVideoUrl = data.video_url;
    }

    const bioClean = bio.trim() ? bio.trim() : null;
    const orgClean = organization.trim() ? organization.trim() : null;
    const industryClean = industry.trim() ? industry.trim() : null;
    const photoClean = photo_url.trim() ? photo_url.trim() : null;
    const videoClean = video_url.trim() ? video_url.trim() : null;

    await apiPatch("/profile", {
      bio: bioClean,
      organization: orgClean,
      industry: industryClean,
      photo_url: uploadedPhotoUrl ?? photoClean,
      video_url: uploadedVideoUrl ?? videoClean,
    });
    await refreshProfile();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h1 className="text-2xl font-[family-name:var(--font-heading)] font-bold text-[#003366]">
          Profile editor
        </h1>
        <p className="text-[#003366]/75 mt-1">
          Upload your profile photo and 1-minute intro video (shown on your public gallery card).
        </p>
        {user && (
          <p className="text-xs text-[#003366]/60 mt-2">Your user ID: {user.id}</p>
        )}
      </div>
      <form
        onSubmit={save}
        className="rounded-[12px] bg-white p-6 shadow-md border border-black/5 space-y-4"
      >
        <div>
          <label className="block text-xs font-medium text-[#003366] mb-1">Bio</label>
          <textarea
            className="w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm min-h-[80px]"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#003366] mb-1">
            Organization
          </label>
          <input
            className="w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#003366] mb-1">
            Profile photo (upload or URL)
          </label>
          <input
            type="file"
            accept="image/*"
            className="w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm bg-white"
            onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
          />
          {photoPreview ? (
            <img
              src={photoPreview}
              alt="Selected profile preview"
              className="mt-3 h-20 w-20 rounded-full object-cover border border-black/5"
            />
          ) : photo_url.trim() ? (
            <img
              src={photo_url}
              alt="Profile photo preview"
              className="mt-3 h-20 w-20 rounded-full object-cover border border-black/5"
            />
          ) : null}
          <input
            className="w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm mt-3"
            value={photo_url}
            onChange={(e) => setPhotoUrl(e.target.value)}
            placeholder="https://… (optional if uploading a file)"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#003366] mb-1">
            Intro video (upload or URL)
          </label>
          <input
            type="file"
            accept="video/*"
            className="w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm bg-white"
            onChange={(e) => setVideoFile(e.target.files?.[0] ?? null)}
          />
          {videoPreview ? (
            <video
              src={videoPreview}
              controls
              className="mt-3 w-full rounded-[12px] border border-black/5"
            />
          ) : video_url.trim() ? (
            <video
              src={video_url}
              controls
              className="mt-3 w-full rounded-[12px] border border-black/5"
            />
          ) : null}
          <input
            className="w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm mt-3"
            value={video_url}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="https://… (optional if uploading a file)"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#003366] mb-1">
            Industry
          </label>
          <input
            className="w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm"
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
          />
        </div>
        <button
          type="submit"
          className="rounded-[12px] bg-[#003366] text-white px-5 py-2.5 font-semibold shadow-sm"
        >
          Save profile
        </button>
        {saved && <p className="text-sm text-[#00A896]">Saved.</p>}
      </form>
    </div>
  );
}
