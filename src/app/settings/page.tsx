"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  BookOpen,
  TrendingUp,
  Share2,
  Settings,
  GraduationCap,
  Palette,
  Server,
  Container,
  Layers,
  Loader2,
} from "lucide-react";
import { updateProfile, changePassword, deleteAccount } from "@/server/actions/settings";
import { updateNotificationPrefs, enrollPath, unEnrollPath } from "@/server/actions/progress";

const navItems = [
  { label: "Dashboard",       icon: LayoutDashboard, href: "/dashboard",       active: false },
  { label: "Today's Lesson",  icon: BookOpen, href: "/lesson",          active: false },
  { label: "Progress",        icon: TrendingUp, href: "/progress",        active: false },
  { label: "Knowledge Graph", icon: Share2, href: "/knowledge-graph", active: false },
  { label: "Settings",        icon: Settings, href: "/settings",        active: true },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
} as const;

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 80, damping: 15 } },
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

export default function SettingsPage() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [activeSection, setActiveSection] = useState("profile");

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

  if (loading) {
    return (
      <div className="min-h-screen bg-[#08090e] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#6366F1] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#08090e] flex">
      <motion.aside
        className="hidden md:flex flex-col bg-[#0f1117]/80 backdrop-blur-sm border-r border-[#1e2030]"
        animate={{ width: sidebarOpen ? 240 : 72 }}
        transition={{ type: "spring", stiffness: 200, damping: 25 }}
      >
        <div className="flex items-center justify-between p-4 h-16 border-b border-[#1e2030]">
          <Link href="/" className="flex items-center gap-2 overflow-hidden">
            <div className="w-8 h-8 min-w-[32px] rounded-lg bg-gradient-to-br from-[#6366F1] to-[#818cf8] flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <AnimatePresence>
              {sidebarOpen && (
                <motion.span
                  className="text-lg font-bold text-[#f1f5f9] whitespace-nowrap"
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                >
                  Dev<span className="text-[#6366F1]">Daily</span>
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-lg hover:bg-[#1e2030] text-[#64748b] transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
            </svg>
          </button>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                item.active
                  ? "bg-gradient-to-r from-[#6366F1]/20 to-transparent text-[#818cf8] border border-[#6366F1]/20"
                  : "text-[#64748b] hover:text-[#e2e8f0] hover:bg-[#1e2030]/50"
              }`}
            >
              <item.icon className={`w-4 h-4 ${item.active ? "text-[#818cf8]" : "text-[#475569]"}`} />
              <AnimatePresence>
                {sidebarOpen && (
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t border-[#1e2030]">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#6366F1] to-[#4f46e5] flex items-center justify-center text-white text-xs font-bold shadow-lg shadow-indigo-500/20">
              {initials}
            </div>
            <AnimatePresence>
              {sidebarOpen && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="overflow-hidden">
                  <div className="text-sm font-medium text-[#e2e8f0]">{userData?.name || "User"}</div>
                  <div className="text-xs text-[#64748b]">{userData?.totalXP?.toLocaleString()} XP</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.aside>

      <div className="md:hidden fixed top-0 left-0 right-0 bg-[#0f1117]/90 backdrop-blur-md border-b border-[#1e2030] z-40 px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#6366F1] to-[#818cf8] flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <GraduationCap className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-base font-bold text-[#f1f5f9]">Dev<span className="text-[#6366F1]">Daily</span></span>
        </Link>
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-4 py-1.5 rounded-lg bg-[#6366F1] text-white text-xs font-semibold shadow-lg shadow-indigo-500/30 disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Save"}
        </button>
      </div>

      <div className="flex-1 overflow-auto pt-14 md:pt-0">
        <div className="max-w-3xl mx-auto px-4 sm:px-8 py-6 sm:py-10">
          <motion.div
            className="hidden md:flex items-center justify-between mb-8"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#f1f5f9] tracking-tight">Settings</h1>
              <p className="text-[#64748b] text-sm mt-1">Manage your profile, preferences, and account.</p>
            </div>
            <motion.button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-[#6366F1] text-white font-semibold text-sm shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/40 transition-shadow disabled:opacity-50"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
            >
              {saving ? (
                <span className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Saving...</span>
              ) : saved ? (
                "✓ Saved"
              ) : (
                "Save Changes"
              )}
            </motion.button>
          </motion.div>

          {error && (
            <motion.div
              className="mb-6 p-3 rounded-xl bg-[#DC2626]/10 border border-[#DC2626]/20 text-sm text-[#FCA5A5]"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {error}
            </motion.div>
          )}

          <div className="md:hidden flex gap-2 overflow-x-auto mb-6 pb-2 scrollbar-none">
            {(["profile", "preferences", "paths", "account"] as const).map((section) => (
              <button
                key={section}
                onClick={() => setActiveSection(section)}
                className={`shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeSection === section
                    ? "bg-[#6366F1] text-white"
                    : "bg-[#11131a] text-[#64748b] border border-[#1e2030]"
                }`}
              >
                {section.charAt(0).toUpperCase() + section.slice(1)}
              </button>
            ))}
          </div>

          <motion.div
            className="space-y-6"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.div variants={itemVariants} className="bg-[#11131a] rounded-2xl p-6 sm:p-8 border border-[#1e2030]" id="profile">
              <h3 className="text-lg font-bold text-[#f1f5f9] mb-6 tracking-tight">Profile</h3>
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#6366F1] to-[#4f46e5] flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-indigo-500/20">
                  {initials}
                </div>
                <div>
                  <button className="text-sm font-medium text-[#818cf8] hover:text-[#a5b4fc] transition-colors">
                    Change avatar
                  </button>
                  <p className="text-xs text-[#64748b] mt-0.5">PNG or JPG. At least 256×256px.</p>
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-[#e2e8f0] mb-1.5">Full name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#161a25] border border-[#1e2030] text-[#e2e8f0] text-sm placeholder-[#475569] focus:outline-none focus:border-[#6366F1]/50 focus:ring-1 focus:ring-[#6366F1]/30 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#e2e8f0] mb-1.5">Email address</label>
                  <input
                    type="email"
                    value={email}
                    disabled
                    className="w-full px-4 py-2.5 rounded-xl bg-[#161a25] border border-[#1e2030] text-[#64748b] text-sm placeholder-[#475569] cursor-not-allowed"
                  />
                  <p className="text-xs text-[#475569] mt-1">Email cannot be changed.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#e2e8f0] mb-1.5">Bio</label>
                  <textarea
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#161a25] border border-[#1e2030] text-[#e2e8f0] text-sm placeholder-[#475569] focus:outline-none focus:border-[#6366F1]/50 focus:ring-1 focus:ring-[#6366F1]/30 transition-all resize-none"
                  />
                </div>
              </div>
            </motion.div>

            <motion.div variants={itemVariants} className="bg-[#11131a] rounded-2xl p-6 sm:p-8 border border-[#1e2030]" id="preferences">
              <h3 className="text-lg font-bold text-[#f1f5f9] mb-6 tracking-tight">Notifications</h3>
              <div className="space-y-5">
                {[
                  { label: "Daily lesson reminder", desc: "Get a notification when your daily lesson is ready", state: dailyReminder, set: setDailyReminder },
                  { label: "Weekly email digest", desc: "Receive a summary of your weekly progress every Monday", state: emailDigest, set: setEmailDigest },
                  { label: "Quiz reminders", desc: "Remind you to take quizzes after completing lessons", state: quizReminders, set: setQuizReminders },
                  { label: "Streak alerts", desc: "Warn you when your streak is about to expire", state: streakAlerts, set: setStreakAlerts },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-[#e2e8f0]">{item.label}</div>
                      <div className="text-xs text-[#64748b] mt-0.5">{item.desc}</div>
                    </div>
                    <button
                      onClick={() => item.set(!item.state)}
                      className={`relative w-11 h-6 rounded-full transition-colors ${
                        item.state ? "bg-[#6366F1]" : "bg-[#1e2030]"
                      }`}
                    >
                      <motion.div
                        className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow"
                        animate={{ x: item.state ? 20 : 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 25 }}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div variants={itemVariants} className="bg-[#11131a] rounded-2xl p-6 sm:p-8 border border-[#1e2030]" id="paths">
              <h3 className="text-lg font-bold text-[#f1f5f9] mb-2 tracking-tight">Learning Paths</h3>
              <p className="text-sm text-[#64748b] mb-6">Choose the paths you want to follow. You can change anytime.</p>
              <div className="grid sm:grid-cols-2 gap-3">
                {(userData?.paths || []).map((path) => {
                  const isEnrolled = enrolledPaths.includes(path.id);
                  const Icon = pathIcons[path.slug] || Palette;
                  return (
                    <button
                      key={path.id}
                      onClick={() => togglePath(path.id)}
                      className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-all duration-200 ${
                        isEnrolled
                          ? "bg-[#6366F1]/10 border-[#6366F1]/30 text-[#e2e8f0]"
                          : "bg-[#161a25] border-[#1e2030] text-[#64748b] hover:border-[#6366F1]/20"
                      }`}
                    >
                      <Icon className="w-5 h-5 text-[#818cf8]" />
                      <div className="flex-1">
                        <div className="text-sm font-semibold">{path.title}</div>
                      </div>
                      <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
                        isEnrolled
                          ? "bg-[#6366F1] border-[#6366F1]"
                          : "border-[#475569]"
                      }`}>
                        {isEnrolled && (
                          <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>

            <motion.div variants={itemVariants} className="bg-[#11131a] rounded-2xl p-6 sm:p-8 border border-[#1e2030]" id="account">
              <h3 className="text-lg font-bold text-[#f1f5f9] mb-6 tracking-tight">Account</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl bg-[#161a25]">
                  <div>
                    <div className="text-sm font-medium text-[#e2e8f0]">Password</div>
                    <div className="text-xs text-[#64748b]">
                      {userData?.hasPassword ? "Password login enabled" : "Set a password for email login"}
                    </div>
                  </div>
                  <button
                    onClick={() => setShowPasswordModal(true)}
                    className="px-4 py-2 rounded-lg bg-[#1e2030] text-[#94a3b8] text-sm font-medium hover:text-[#e2e8f0] transition-colors"
                  >
                    {userData?.hasPassword ? "Change" : "Set Password"}
                  </button>
                </div>
                <div className="flex items-center justify-between p-4 rounded-xl bg-[#161a25]">
                  <div>
                    <div className="text-sm font-medium text-[#e2e8f0]">Export data</div>
                    <div className="text-xs text-[#64748b]">Download all your learning data as JSON</div>
                  </div>
                  <button className="px-4 py-2 rounded-lg bg-[#1e2030] text-[#94a3b8] text-sm font-medium hover:text-[#e2e8f0] transition-colors">
                    Export
                  </button>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-[#1e2030]">
                <h4 className="text-sm font-semibold text-[#ef4444] mb-4">Danger Zone</h4>
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="w-full px-4 py-3 rounded-xl border border-[#ef4444]/30 text-[#ef4444] text-sm font-medium hover:bg-[#ef4444]/10 transition-colors"
                >
                  Delete Account
                </button>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {showPasswordModal && (
          <motion.div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-[#11131a] rounded-2xl p-8 max-w-md w-full border border-[#1e2030] shadow-2xl"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <h3 className="text-lg font-bold text-[#f1f5f9] mb-6">Change Password</h3>

              {passwordError && (
                <div className="mb-4 p-3 rounded-xl bg-[#DC2626]/10 border border-[#DC2626]/20 text-sm text-[#FCA5A5]">
                  {passwordError}
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#e2e8f0] mb-1.5">Current password</label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#161a25] border border-[#1e2030] text-[#e2e8f0] text-sm focus:outline-none focus:border-[#6366F1]/50 focus:ring-1 focus:ring-[#6366F1]/30 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#e2e8f0] mb-1.5">New password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#161a25] border border-[#1e2030] text-[#e2e8f0] text-sm focus:outline-none focus:border-[#6366F1]/50 focus:ring-1 focus:ring-[#6366F1]/30 transition-all"
                  />
                  <p className="text-xs text-[#475569] mt-1">At least 8 characters</p>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => { setShowPasswordModal(false); setPasswordError(""); setCurrentPassword(""); setNewPassword(""); }}
                  className="flex-1 px-4 py-3 rounded-xl bg-[#1e2030] text-[#94a3b8] text-sm font-medium hover:text-[#e2e8f0] transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleChangePassword}
                  disabled={passwordSaving}
                  className="flex-1 px-4 py-3 rounded-xl bg-[#6366F1] text-white text-sm font-semibold shadow-lg shadow-indigo-500/30 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {passwordSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  {passwordSaving ? "Updating..." : "Update"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-[#11131a] rounded-2xl p-8 max-w-md w-full border border-[#1e2030] shadow-2xl"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <div className="w-12 h-12 rounded-full bg-[#ef4444]/20 flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-[#ef4444]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-[#f1f5f9] text-center mb-2">Delete Account?</h3>
              <p className="text-sm text-[#64748b] text-center mb-6">
                This action is permanent. All your progress, achievements, and data will be wiped.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={deleting}
                  className="flex-1 px-4 py-3 rounded-xl bg-[#1e2030] text-[#94a3b8] text-sm font-medium hover:text-[#e2e8f0] transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteAccount}
                  disabled={deleting}
                  className="flex-1 px-4 py-3 rounded-xl bg-[#ef4444] text-white text-sm font-semibold shadow-lg shadow-red-500/30 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  {deleting ? "Deleting..." : "Delete Forever"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
