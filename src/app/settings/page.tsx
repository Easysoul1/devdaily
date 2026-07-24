"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Palette,
  Server,
  Container,
  Layers,
  Loader2,
  Check,
  ShieldAlert,
  Download,
  KeyRound,
  User,
  Bell,
  GitBranch,
  AlertCircle,
} from "lucide-react";
import { updateProfile, changePassword, deleteAccount } from "@/server/actions/settings";
import { updateNotificationPrefs, enrollPath, unEnrollPath } from "@/server/actions/progress";
import { AppShell } from "@/components/ui/AppShell";
import { PageContainer, Skeleton } from "@/components/ui/primitives";
import { pathHex } from "@/lib/theme";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
} as const;

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 90, damping: 17 } },
};

interface UserData {
  id: string;
  name: string | null;
  email: string | null;
  bio: string | null;
  image: string | null;
  totalXP: number;
  currentStreak: number;
  enrolledPathIds: string[];
  dailyReminder: boolean;
  emailDigest: boolean;
  quizReminders: boolean;
  streakAlerts: boolean;
  hasPassword: boolean;
  paths: { id: string; slug: string; title: string; color: string }[];
}

const pathIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  frontend: Palette,
  backend: Server,
  devops: Container,
  "system-design": Layers,
};

const SECTIONS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "preferences", label: "Notifications", icon: Bell },
  { id: "paths", label: "Paths", icon: GitBranch },
  { id: "account", label: "Account", icon: KeyRound },
] as const;

export default function SettingsPage() {
  const router = useRouter();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [activeSection, setActiveSection] = useState<(typeof SECTIONS)[number]["id"]>("profile");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [dailyReminder, setDailyReminder] = useState(true);
  const [emailDigest, setEmailDigest] = useState(false);
  const [quizReminders, setQuizReminders] = useState(true);
  const [streakAlerts, setStreakAlerts] = useState(true);
  const [enrolledPaths, setEnrolledPaths] = useState<string[]>([]);

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetch("/api/user")
      .then((r) => r.json())
      .then((data: UserData) => {
        setUserData(data);
        setName(data.name || "");
        setEmail(data.email || "");
        setBio(data.bio || "");
        setDailyReminder(data.dailyReminder);
        setEmailDigest(data.emailDigest);
        setQuizReminders(data.quizReminders);
        setStreakAlerts(data.streakAlerts);
        setEnrolledPaths(data.enrolledPathIds || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const initials = userData?.name
    ? userData.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : userData?.email?.[0]?.toUpperCase() || "U";

  const handleSave = useCallback(async () => {
    setSaving(true);
    setError("");
    setSaved(false);

    const profileForm = new FormData();
    profileForm.set("name", name);
    profileForm.set("bio", bio);

    const profileResult = await updateProfile(profileForm);
    if (profileResult.error) {
      setError(typeof profileResult.error === "string" ? profileResult.error : "Failed to save profile");
      setSaving(false);
      return;
    }

    const prefsForm = new FormData();
    prefsForm.set("dailyReminder", String(dailyReminder));
    prefsForm.set("emailDigest", String(emailDigest));
    prefsForm.set("quizReminders", String(quizReminders));
    prefsForm.set("streakAlerts", String(streakAlerts));

    const prefsResult = await updateNotificationPrefs(prefsForm);
    if (prefsResult.error) {
      setError(typeof prefsResult.error === "string" ? prefsResult.error : "Failed to save preferences");
      setSaving(false);
      return;
    }

    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }, [name, bio, dailyReminder, emailDigest, quizReminders, streakAlerts]);

  const togglePath = async (pathId: string) => {
    const isEnrolled = enrolledPaths.includes(pathId);
    const form = new FormData();
    form.set("pathId", pathId);

    if (isEnrolled) {
      if (enrolledPaths.length <= 1) return;
      const result = await unEnrollPath(form);
      if (result.error) {
        setError(typeof result.error === "string" ? result.error : "Failed to unenroll");
        return;
      }
      setEnrolledPaths((prev) => prev.filter((p) => p !== pathId));
    } else {
      const result = await enrollPath(form);
      if (result.error) {
        setError(typeof result.error === "string" ? result.error : "Failed to enroll");
        return;
      }
      setEnrolledPaths((prev) => [...prev, pathId]);
    }
  };

  const handleChangePassword = async () => {
    setPasswordError("");
    if (!currentPassword || !newPassword) {
      setPasswordError("Both fields are required.");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }

    setPasswordSaving(true);
    const form = new FormData();
    form.set("currentPassword", currentPassword);
    form.set("newPassword", newPassword);

    const result = await changePassword(form);
    setPasswordSaving(false);

    if (result.error) {
      setPasswordError(typeof result.error === "string" ? result.error : "Failed to change password");
      return;
    }

    setShowPasswordModal(false);
    setCurrentPassword("");
    setNewPassword("");
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    const result = await deleteAccount();
    if (result.error) {
      setError(typeof result.error === "string" ? result.error : "Failed to delete account");
      setDeleting(false);
      setShowDeleteConfirm(false);
      return;
    }
    await signOut({ redirect: false });
    router.push("/");
  };

  const saveButton = (
    <motion.button
      onClick={handleSave}
      disabled={saving}
      className="inline-flex items-center gap-2 rounded-lg bg-[var(--color-signal)] px-4 py-2 text-sm font-semibold text-[var(--color-signal-ink)] shadow-[0_6px_20px_-8px_var(--color-signal)] transition-transform disabled:opacity-50"
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.97 }}
    >
      {saving ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" /> Saving
        </>
      ) : saved ? (
        <>
          <Check className="h-4 w-4" strokeWidth={2.5} /> Saved
        </>
      ) : (
        "Save changes"
      )}
    </motion.button>
  );

  const fieldClass =
    "w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-surface-2)] px-4 py-2.5 text-sm text-[var(--color-ink)] placeholder-[var(--color-ink-faint)] transition-colors focus:border-[var(--color-signal)] focus:outline-none focus:ring-2 focus:ring-[color-mix(in_oklab,var(--color-signal)_35%,transparent)]";

  const cardClass =
    "rounded-[var(--radius-xl)] border border-[var(--color-line)] bg-[var(--color-surface)] p-6 sm:p-8";

  return (
    <AppShell title="Settings" action={saveButton}>
      <PageContainer className="max-w-3xl">
        {loading ? (
          <div className="space-y-6">
            <Skeleton className="h-64 rounded-[var(--radius-xl)]" />
            <Skeleton className="h-48 rounded-[var(--radius-xl)]" />
          </div>
        ) : (
          <>
            {/* Section pills */}
            <div className="mb-8 flex gap-1.5 overflow-x-auto pb-1">
              {SECTIONS.map((s) => {
                const active = activeSection === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => {
                      setActiveSection(s.id);
                      document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                    className={`relative inline-flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                      active
                        ? "text-[var(--color-signal-ink)]"
                        : "text-[var(--color-ink-mut)] hover:text-[var(--color-ink)]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="settings-pill"
                        className="absolute inset-0 rounded-lg bg-[var(--color-signal)]"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                    <s.icon className="relative z-10 h-4 w-4" strokeWidth={1.75} />
                    <span className="relative z-10">{s.label}</span>
                  </button>
                );
              })}
            </div>

            {error && (
              <div className="mb-6 flex items-center gap-2 rounded-xl border border-[color-mix(in_oklab,var(--color-bad)_35%,transparent)] bg-[color-mix(in_oklab,var(--color-bad)_10%,transparent)] p-4 text-sm text-[var(--color-bad)]">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <motion.div
              className="space-y-6"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {/* Profile */}
              <motion.section variants={itemVariants} className={cardClass} id="profile">
                <h2 className="mb-6 font-display text-lg font-semibold tracking-tight text-[var(--color-ink)]">
                  Profile
                </h2>
                <div className="mb-8 flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--color-signal)] font-display text-xl font-bold text-[var(--color-signal-ink)]">
                    {initials}
                  </div>
                  <div>
                    <button className="text-sm font-medium text-[var(--color-signal-hi)] transition-colors hover:text-[var(--color-signal)]">
                      Change avatar
                    </button>
                    <p className="mt-0.5 text-xs text-[var(--color-ink-mut)]">PNG or JPG, at least 256×256px.</p>
                  </div>
                </div>

                <div className="space-y-5">
                  <div>
                    <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-[var(--color-ink-soft)]">
                      Full name
                    </label>
                    <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} className={fieldClass} />
                  </div>
                  <div>
                    <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-[var(--color-ink-soft)]">
                      Email address
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={email}
                      disabled
                      className="w-full cursor-not-allowed rounded-xl border border-[var(--color-line)] bg-[var(--color-surface-2)] px-4 py-2.5 text-sm text-[var(--color-ink-faint)]"
                    />
                    <p className="mt-1 text-xs text-[var(--color-ink-faint)]">Email can&apos;t be changed.</p>
                  </div>
                  <div>
                    <label htmlFor="bio" className="mb-1.5 block text-sm font-medium text-[var(--color-ink-soft)]">
                      Bio
                    </label>
                    <textarea
                      id="bio"
                      rows={3}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      className={`${fieldClass} resize-none`}
                    />
                  </div>
                </div>
              </motion.section>

              {/* Notifications */}
              <motion.section variants={itemVariants} className={cardClass} id="preferences">
                <h2 className="mb-6 font-display text-lg font-semibold tracking-tight text-[var(--color-ink)]">
                  Notifications
                </h2>
                <div className="space-y-5">
                  {[
                    { label: "Daily lesson reminder", desc: "A nudge when your next lesson is ready", state: dailyReminder, set: setDailyReminder },
                    { label: "Weekly email digest", desc: "A summary of your progress every Monday", state: emailDigest, set: setEmailDigest },
                    { label: "Quiz reminders", desc: "Prompt you to take the quiz after a lesson", state: quizReminders, set: setQuizReminders },
                    { label: "Streak alerts", desc: "Warn you before your streak expires", state: streakAlerts, set: setStreakAlerts },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-sm font-medium text-[var(--color-ink)]">{item.label}</div>
                        <div className="mt-0.5 text-xs text-[var(--color-ink-mut)]">{item.desc}</div>
                      </div>
                      <button
                        role="switch"
                        aria-checked={item.state}
                        aria-label={item.label}
                        onClick={() => item.set(!item.state)}
                        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                          item.state ? "bg-[var(--color-signal)]" : "bg-[var(--color-surface-3)]"
                        }`}
                      >
                        <motion.span
                          className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow"
                          animate={{ x: item.state ? 20 : 0 }}
                          transition={{ type: "spring", stiffness: 300, damping: 25 }}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </motion.section>

              {/* Paths */}
              <motion.section variants={itemVariants} className={cardClass} id="paths">
                <h2 className="mb-2 font-display text-lg font-semibold tracking-tight text-[var(--color-ink)]">
                  Learning paths
                </h2>
                <p className="mb-6 text-sm text-[var(--color-ink-mut)]">
                  Pick the tracks you want a daily lesson from. Change them whenever.
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {(userData?.paths || []).map((path) => {
                    const isEnrolled = enrolledPaths.includes(path.id);
                    const Icon = pathIcons[path.slug] || Palette;
                    const c = pathHex(path.slug);
                    return (
                      <button
                        key={path.id}
                        onClick={() => togglePath(path.id)}
                        className="flex items-center gap-3 rounded-xl border p-4 text-left transition-colors"
                        style={
                          isEnrolled
                            ? {
                                borderColor: `color-mix(in oklab, ${c} 40%, transparent)`,
                                background: `color-mix(in oklab, ${c} 10%, transparent)`,
                              }
                            : undefined
                        }
                      >
                        <span
                          className="flex h-9 w-9 items-center justify-center rounded-lg"
                          style={{ background: `color-mix(in oklab, ${c} 16%, transparent)`, color: c }}
                        >
                          <Icon className="h-4.5 w-4.5" />
                        </span>
                        <div className="flex-1">
                          <div className={`text-sm font-semibold ${isEnrolled ? "text-[var(--color-ink)]" : "text-[var(--color-ink-soft)]"}`}>
                            {path.title}
                          </div>
                        </div>
                        <span
                          className="flex h-5 w-5 items-center justify-center rounded-md border-2 transition-colors"
                          style={
                            isEnrolled
                              ? { background: c, borderColor: c }
                              : { borderColor: "var(--color-line-strong)" }
                          }
                        >
                          {isEnrolled && (
                            <Check className="h-3 w-3 text-[var(--color-base)]" strokeWidth={3} />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </motion.section>

              {/* Account */}
              <motion.section variants={itemVariants} className={cardClass} id="account">
                <h2 className="mb-6 font-display text-lg font-semibold tracking-tight text-[var(--color-ink)]">
                  Account
                </h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4 rounded-xl bg-[var(--color-surface-2)] p-4">
                    <div className="flex items-center gap-3">
                      <KeyRound className="h-4 w-4 text-[var(--color-ink-mut)]" strokeWidth={1.75} />
                      <div>
                        <div className="text-sm font-medium text-[var(--color-ink)]">Password</div>
                        <div className="text-xs text-[var(--color-ink-mut)]">
                          {userData?.hasPassword ? "Password login is enabled" : "Set a password for email login"}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowPasswordModal(true)}
                      className="rounded-lg border border-[var(--color-line-strong)] px-4 py-2 text-sm font-medium text-[var(--color-ink-soft)] transition-colors hover:text-[var(--color-ink)]"
                    >
                      {userData?.hasPassword ? "Change" : "Set password"}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-4 rounded-xl bg-[var(--color-surface-2)] p-4">
                    <div className="flex items-center gap-3">
                      <Download className="h-4 w-4 text-[var(--color-ink-mut)]" strokeWidth={1.75} />
                      <div>
                        <div className="text-sm font-medium text-[var(--color-ink)]">Export data</div>
                        <div className="text-xs text-[var(--color-ink-mut)]">Download your learning history as JSON</div>
                      </div>
                    </div>
                    <button className="rounded-lg border border-[var(--color-line-strong)] px-4 py-2 text-sm font-medium text-[var(--color-ink-soft)] transition-colors hover:text-[var(--color-ink)]">
                      Export
                    </button>
                  </div>
                </div>

                <div className="mt-8 border-t border-[var(--color-line)] pt-6">
                  <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-[var(--color-bad)]">
                    <ShieldAlert className="h-4 w-4" strokeWidth={1.75} />
                    Danger zone
                  </h3>
                  <button
                    onClick={() => setShowDeleteConfirm(true)}
                    className="w-full rounded-xl border border-[color-mix(in_oklab,var(--color-bad)_30%,transparent)] px-4 py-3 text-sm font-medium text-[var(--color-bad)] transition-colors hover:bg-[color-mix(in_oklab,var(--color-bad)_10%,transparent)]"
                  >
                    Delete account
                  </button>
                </div>
              </motion.section>
            </motion.div>
          </>
        )}
      </PageContainer>

      {/* Password modal */}
      <AnimatePresence>
        {showPasswordModal && (
          <motion.div
            className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Change password"
          >
            <motion.div
              className="w-full max-w-md rounded-[var(--radius-xl)] border border-[var(--color-line)] bg-[var(--color-surface)] p-8 shadow-2xl"
              initial={{ scale: 0.94, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 12 }}
              transition={{ type: "spring", stiffness: 300, damping: 26 }}
            >
              <h2 className="mb-6 font-display text-lg font-semibold text-[var(--color-ink)]">Change password</h2>

              {passwordError && (
                <div className="mb-4 flex items-center gap-2 rounded-xl border border-[color-mix(in_oklab,var(--color-bad)_35%,transparent)] bg-[color-mix(in_oklab,var(--color-bad)_10%,transparent)] p-3 text-sm text-[var(--color-bad)]">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {passwordError}
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label htmlFor="cur-pw" className="mb-1.5 block text-sm font-medium text-[var(--color-ink-soft)]">
                    Current password
                  </label>
                  <input id="cur-pw" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className={fieldClass} />
                </div>
                <div>
                  <label htmlFor="new-pw" className="mb-1.5 block text-sm font-medium text-[var(--color-ink-soft)]">
                    New password
                  </label>
                  <input id="new-pw" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={fieldClass} />
                  <p className="mt-1 text-xs text-[var(--color-ink-faint)]">At least 8 characters.</p>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => {
                    setShowPasswordModal(false);
                    setPasswordError("");
                    setCurrentPassword("");
                    setNewPassword("");
                  }}
                  className="flex-1 rounded-xl border border-[var(--color-line-strong)] px-4 py-3 text-sm font-medium text-[var(--color-ink-soft)] transition-colors hover:text-[var(--color-ink)]"
                >
                  Cancel
                </button>
                <button
                  onClick={handleChangePassword}
                  disabled={passwordSaving}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--color-signal)] px-4 py-3 text-sm font-semibold text-[var(--color-signal-ink)] transition-transform hover:-translate-y-0.5 disabled:opacity-50"
                >
                  {passwordSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {passwordSaving ? "Updating" : "Update"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete confirm */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div
            className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Delete account"
          >
            <motion.div
              className="w-full max-w-md rounded-[var(--radius-xl)] border border-[var(--color-line)] bg-[var(--color-surface)] p-8 shadow-2xl"
              initial={{ scale: 0.94, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 12 }}
              transition={{ type: "spring", stiffness: 300, damping: 26 }}
            >
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--color-bad)_18%,transparent)]">
                <ShieldAlert className="h-6 w-6 text-[var(--color-bad)]" strokeWidth={1.75} />
              </div>
              <h2 className="mb-2 text-center font-display text-lg font-semibold text-[var(--color-ink)]">
                Delete your account?
              </h2>
              <p className="mb-6 text-center text-sm text-[var(--color-ink-mut)]">
                This is permanent. Your progress, achievements, and streak history are erased and can&apos;t be recovered.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={deleting}
                  className="flex-1 rounded-xl border border-[var(--color-line-strong)] px-4 py-3 text-sm font-medium text-[var(--color-ink-soft)] transition-colors hover:text-[var(--color-ink)]"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteAccount}
                  disabled={deleting}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--color-bad)] px-4 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 disabled:opacity-50"
                >
                  {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {deleting ? "Deleting" : "Delete forever"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppShell>
  );
}