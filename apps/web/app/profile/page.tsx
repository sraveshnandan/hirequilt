"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import "./profile.css";

type CandidateProfile = {
  email: string;
  displayName: string | null;
  headline: string | null;
  summary: string | null;
  experienceLevel: string | null;
  targetRoles: string[];
  targetLocations: string[];
  remotePreference: string | null;
  workAuthorization: string | null;
  salaryFloor: number | null;
};

type Resume = {
  id: string;
  fileName: string;
  mimeType: string;
  byteSize: number;
  parseStatus: string;
  createdAt: string;
};

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

function getOwnerKey(): string {
  const storageKey = "hirequilt.dev-owner";
  const existing = window.localStorage.getItem(storageKey);
  if (existing) return existing;

  const next = `local-${crypto.randomUUID()}`;
  window.localStorage.setItem(storageKey, next);
  return next;
}

function splitList(value: string): string[] {
  return value.split(",").map((item) => item.trim()).filter(Boolean);
}

function formatBytes(bytes: number): string {
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default function ProfilePage() {
  const ownerKeyRef = useRef<string | null>(null);
  const [profile, setProfile] = useState<CandidateProfile>({
    email: "",
    displayName: "",
    headline: "",
    summary: "",
    experienceLevel: "student",
    targetRoles: [],
    targetLocations: [],
    remotePreference: "open",
    workAuthorization: "",
    salaryFloor: null,
  });
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState<{ tone: "neutral" | "success" | "error"; text: string }>({
    tone: "neutral",
    text: "Your profile stays editable until you approve it.",
  });

  function getHeaders(): Record<string, string> {
    const nextHeaders: Record<string, string> = {};
    if (ownerKeyRef.current) nextHeaders["x-hirequilt-owner"] = ownerKeyRef.current;
    return nextHeaders;
  }

  useEffect(() => {
    const nextOwnerKey = getOwnerKey();
    ownerKeyRef.current = nextOwnerKey;

    async function loadProfile(): Promise<void> {
      try {
        const [profileResponse, resumeResponse] = await Promise.all([
          fetch(`${apiUrl}/v1/profile`, { headers: { "x-hirequilt-owner": nextOwnerKey } }),
          fetch(`${apiUrl}/v1/resumes`, { headers: { "x-hirequilt-owner": nextOwnerKey } }),
        ]);

        if (!profileResponse.ok && profileResponse.status !== 404) throw new Error("The API is not ready for profile data yet.");
        if (!resumeResponse.ok && resumeResponse.status !== 404) throw new Error("The API is not ready for resume data yet.");

        const profilePayload = await profileResponse.json() as { profile?: CandidateProfile | null };
        const resumePayload = await resumeResponse.json() as { resumes?: Resume[] };
        if (profilePayload.profile) setProfile(profilePayload.profile);
        setResumes(resumePayload.resumes ?? []);
      } catch (error) {
        setStatus({ tone: "error", text: error instanceof Error ? error.message : "Could not reach the API." });
      } finally {
        setIsLoading(false);
      }
    }

    void loadProfile();
  }, []);

  async function saveProfile(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setIsSaving(true);
    setStatus({ tone: "neutral", text: "Saving your editable profile…" });

    try {
      const response = await fetch(`${apiUrl}/v1/profile`, {
        method: "PUT",
        headers: { ...getHeaders(), "content-type": "application/json" },
        body: JSON.stringify({
          ...profile,
          targetRoles: profile.targetRoles,
          targetLocations: profile.targetLocations,
        }),
      });
      const payload = await response.json() as { profile?: CandidateProfile; message?: string };
      if (!response.ok || !payload.profile) throw new Error(payload.message ?? "Profile could not be saved.");
      setProfile(payload.profile);
      setStatus({ tone: "success", text: "Profile saved. Nothing is submitted or shared automatically." });
    } catch (error) {
      setStatus({ tone: "error", text: error instanceof Error ? error.message : "Profile could not be saved." });
    } finally {
      setIsSaving(false);
    }
  }

  function updateListField(field: "targetRoles" | "targetLocations", event: ChangeEvent<HTMLInputElement>): void {
    setProfile((current) => ({ ...current, [field]: splitList(event.target.value) }));
  }

  async function uploadResume(): Promise<void> {
    if (!selectedFile) return;
    setStatus({ tone: "neutral", text: "Uploading privately; extraction is kept pending for review." });

    const formData = new FormData();
    formData.append("resume", selectedFile);
    try {
      const response = await fetch(`${apiUrl}/v1/resumes`, {
        method: "POST",
        headers: getHeaders(),
        body: formData,
      });
      const payload = await response.json() as { resume?: Resume; message?: string };
      if (!response.ok || !payload.resume) throw new Error(payload.message ?? "Resume could not be uploaded.");
      setResumes((current) => [payload.resume as Resume, ...current]);
      setSelectedFile(null);
      setStatus({ tone: "success", text: "Resume stored privately. Evidence extraction will require your review." });
    } catch (error) {
      setStatus({ tone: "error", text: error instanceof Error ? error.message : "Resume could not be uploaded." });
    }
  }

  async function deleteResume(id: string): Promise<void> {
    const response = await fetch(`${apiUrl}/v1/resumes/${id}`, { method: "DELETE", headers: getHeaders() });
    if (response.ok) {
      setResumes((current) => current.filter((resume) => resume.id !== id));
      setStatus({ tone: "success", text: "Resume deleted from the private store." });
    } else {
      setStatus({ tone: "error", text: "Resume could not be deleted." });
    }
  }

  return (
    <main className="profile-shell">
      <header className="profile-topbar">
        <Link className="profile-wordmark" href="/">hire<span>quilt</span></Link>
        <span className="profile-step">Phase 1 / candidate evidence</span>
      </header>

      <div className="profile-layout">
        <section className="profile-intro" aria-labelledby="profile-title">
          <p className="kicker">Your evidence, in context.</p>
          <h1 id="profile-title">Build the profile every recommendation can point back to.</h1>
          <p>
            Start with the facts you want HireQuilt to use. You can correct, export, or delete them
            before any future matching or tailoring step.
          </p>
          <div className="trust-note">
            <strong>Control boundary</strong>
            <span>Uploads stay private. Parsing is pending. No application is created here.</span>
          </div>
        </section>

        <section className="profile-workspace" aria-label="Candidate profile workspace">
          <div className="workspace-heading">
            <div>
              <span className="small-label">Editable profile</span>
              <h2>Candidate details</h2>
            </div>
            <span className="dev-badge">local identity</span>
          </div>

          {isLoading ? <p className="loading-state">Loading your local profile…</p> : (
            <form className="profile-form" onSubmit={saveProfile}>
              <label>
                Email
                <input required type="email" value={profile.email} onChange={(event) => setProfile({ ...profile, email: event.target.value })} placeholder="you@example.com" />
              </label>
              <label>
                Name
                <input value={profile.displayName ?? ""} onChange={(event) => setProfile({ ...profile, displayName: event.target.value })} placeholder="Your name" />
              </label>
              <label className="wide-field">
                Target role families
                <input value={profile.targetRoles.join(", ")} onChange={(event) => updateListField("targetRoles", event)} placeholder="Product engineer, data analyst" />
                <span className="field-hint">Separate roles with commas.</span>
              </label>
              <label>
                Experience level
                <select value={profile.experienceLevel ?? ""} onChange={(event) => setProfile({ ...profile, experienceLevel: event.target.value })}>
                  <option value="student">Student</option>
                  <option value="new_grad">New graduate</option>
                  <option value="early_career">Early career</option>
                  <option value="career_switcher">Career switcher</option>
                </select>
              </label>
              <label>
                Work mode
                <select value={profile.remotePreference ?? ""} onChange={(event) => setProfile({ ...profile, remotePreference: event.target.value })}>
                  <option value="open">Open to options</option>
                  <option value="remote">Remote</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="onsite">On-site</option>
                </select>
              </label>
              <label className="wide-field">
                Target locations
                <input value={profile.targetLocations.join(", ")} onChange={(event) => updateListField("targetLocations", event)} placeholder="Bengaluru, London, Remote" />
              </label>
              <label className="wide-field">
                Work authorization notes
                <input value={profile.workAuthorization ?? ""} onChange={(event) => setProfile({ ...profile, workAuthorization: event.target.value })} placeholder="Only what you want to disclose" />
              </label>
              <label className="wide-field">
                Short summary
                <textarea rows={4} value={profile.summary ?? ""} onChange={(event) => setProfile({ ...profile, summary: event.target.value })} placeholder="The work you want to be known for" />
              </label>
              <div className="form-actions wide-field">
                <button className="primary-button" disabled={isSaving} type="submit">{isSaving ? "Saving…" : "Save profile"}</button>
                <span className={`status-message ${status.tone}`} role="status">{status.text}</span>
              </div>
            </form>
          )}

          <div className="resume-section">
            <div className="section-title-row">
              <div>
                <span className="small-label">Private document</span>
                <h2>Resume evidence</h2>
              </div>
              <span className="size-note">PDF or DOCX · 5 MB max</span>
            </div>
            <div className="upload-row">
              <label className="file-picker">
                <span>{selectedFile ? selectedFile.name : "Choose a resume"}</span>
                <input type="file" accept="application/pdf,.pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.docx" onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)} />
              </label>
              <button className="secondary-button" disabled={!selectedFile} onClick={() => void uploadResume()} type="button">Upload privately</button>
            </div>
            <div className="resume-list" aria-live="polite">
              {resumes.length === 0 ? <p className="empty-state">No resume uploaded yet. Start with the version you trust most.</p> : resumes.map((resume) => (
                <div className="resume-row" key={resume.id}>
                  <div><strong>{resume.fileName}</strong><span>{formatBytes(resume.byteSize)} · {resume.parseStatus}</span></div>
                  <button className="text-button" onClick={() => void deleteResume(resume.id)} type="button">Delete</button>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
