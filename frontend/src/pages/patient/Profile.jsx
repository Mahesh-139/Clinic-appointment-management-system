import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Mail,
  Phone,
  Calendar,
  Camera,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Save,
  HeartPulse,
  ShieldCheck,
} from "lucide-react";
import Button from "../../components/Button.jsx";
import Input from "../../components/Input.jsx";
import PageHeader from "../../components/PageHeader.jsx";
import GlassPanel from "../../components/GlassPanel.jsx";
import GlassCalendar from "../../components/GlassCalendar.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import ErrorState from "../../components/ErrorState.jsx";
import {
  getPatientProfile,
  updatePatientProfile,
  uploadPatientPhoto,
} from "../../services/patientService.js";
import { deleteMyAccount } from "../../services/authService.js";
import { getLocalTodayIso, resolveMediaUrl } from "../../utils/constants.js";
import { fadeInUp } from "../../components/animations/variants.js";

export default function Profile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState({
    full_name: "",
    email: "",
    phone: "",
    date_of_birth: "",
    gender: "",
    address: "",
    photo_url: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState("");
  const [saveError, setSaveError] = useState("");

  const [showDobCalendar, setShowDobCalendar] = useState(false);

  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState("");

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const loadProfile = async () => {
    setIsLoading(true);
    setFetchError(false);
    try {
      const data = await getPatientProfile();
      setProfile({
        full_name: data.full_name || "",
        email: data.email || "",
        phone: data.phone || "",
        date_of_birth: data.date_of_birth || "",
        gender: data.gender || "",
        address: data.address || "",
        photo_url: data.photo_url || "",
      });
    } catch {
      setFetchError(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  function updateField(field) {
    return (e) => {
      setSaveSuccess("");
      setSaveError("");
      setProfile((p) => ({ ...p, [field]: e.target.value }));
    };
  }

  async function handlePhotoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setPhotoError("Please select a JPG, PNG, or WEBP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("Image must be smaller than 5MB.");
      return;
    }

    setIsUploadingPhoto(true);
    setPhotoError("");
    try {
      const res = await uploadPatientPhoto(file);
      setProfile((p) => ({ ...p, photo_url: res.photo_url }));
      setSaveSuccess("Profile photo updated successfully.");
    } catch (err) {
      setPhotoError(err.response?.data?.detail || "Failed to upload photo. Use JPG, PNG or WEBP.");
    } finally {
      setIsUploadingPhoto(false);
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess("");
    setSaveError("");

    try {
      const updated = await updatePatientProfile({
        full_name: profile.full_name.trim(),
        phone: profile.phone.trim() || null,
        date_of_birth: profile.date_of_birth || null,
        gender: profile.gender || null,
        address: profile.address.trim() || null,
      });

      setProfile({
        full_name: updated.full_name || "",
        email: updated.email || "",
        phone: updated.phone || "",
        date_of_birth: updated.date_of_birth || "",
        gender: updated.gender || "",
        address: updated.address || "",
        photo_url: updated.photo_url || profile.photo_url || "",
      });
      setSaveSuccess("Your profile has been saved successfully.");
    } catch (err) {
      const detail = err.response?.data?.detail;
      setSaveError(detail || "We couldn't save your profile changes. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteAccount() {
    setIsDeleting(true);
    setDeleteError("");
    try {
      await deleteMyAccount();
      navigate("/", { replace: true });
    } catch (err) {
      setDeleteError(err.response?.data?.detail || "Failed to delete account. Please try again.");
      setIsDeleting(false);
    }
  }

  if (isLoading) return <LoadingState label="Loading your profile..." />;

  if (fetchError) {
    return (
      <div className="max-w-xl space-y-6">
        <PageHeader title="My Profile" />
        <ErrorState
          title="Failed to load profile"
          description="We encountered an issue fetching your account details."
          onRetry={loadProfile}
        />
      </div>
    );
  }

  const initials = (profile.full_name || "Patient")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const todayIso = getLocalTodayIso();
  const resolvedPhotoUrl = resolveMediaUrl(profile.photo_url);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Profile"
        subtitle="Manage your personal information, profile photo, and account settings."
      />

      {saveSuccess && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2.5 rounded-2xl border border-emerald-400/35 bg-emerald-500/15 p-4 text-xs font-semibold text-emerald-100 shadow-glass-sm sm:text-sm"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" />
          <span>{saveSuccess}</span>
        </motion.div>
      )}

      {saveError && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2.5 rounded-2xl border border-rose-400/35 bg-rose-500/15 p-4 text-xs font-semibold text-rose-100 shadow-glass-sm sm:text-sm"
        >
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-300" />
          <span>{saveError}</span>
        </motion.div>
      )}

      {/* Profile Header Card + Side Accent Card (Image 1 reference) */}
      <div className="grid gap-6 lg:grid-cols-12">
        <motion.div initial="hidden" animate="visible" variants={fadeInUp} className="lg:col-span-8">
          <GlassPanel padding="p-6 sm:p-8" className="space-y-6">
            {/* Photo + Identity Bar */}
            <div className="flex flex-col gap-5 border-b border-[#6BA3BE]/20 pb-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="relative h-20 w-20 flex-shrink-0">
                  <div className="h-20 w-20 overflow-hidden rounded-2xl bg-gradient-to-br from-[#0A7075] to-[#274D60] ring-2 ring-[#6BA3BE]/40 shadow-sm">
                    {resolvedPhotoUrl ? (
                      <img src={resolvedPhotoUrl} alt="Profile" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xl font-bold text-white">
                        {initials}
                      </div>
                    )}
                  </div>
                  <label
                    htmlFor="photo-upload"
                    className="absolute -bottom-1 -right-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow transition-transform hover:scale-105"
                    title="Change Photo"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <input
                      id="photo-upload"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoChange}
                      className="hidden"
                      disabled={isUploadingPhoto}
                    />
                  </label>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-white">
                    {profile.full_name || "Patient"}
                  </h2>
                  <p className="text-xs text-[#6BA3BE]">{profile.email}</p>
                  <p className="mt-1 text-[11px] text-[#89AAB9]">JPG, PNG or WEBP up to 5MB</p>
                  {photoError && (
                    <p className="mt-1 text-xs font-medium text-rose-300">{photoError}</p>
                  )}
                  {isUploadingPhoto && (
                    <p className="mt-1 text-xs font-semibold text-[#0C969C]">Uploading photo...</p>
                  )}
                </div>
              </div>
            </div>

            {/* Personal Information Form */}
            <form onSubmit={handleSave} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  id="fullName"
                  label="Full Name"
                  required
                  value={profile.full_name}
                  onChange={updateField("full_name")}
                  leftIcon={<User className="h-4 w-4" />}
                />

                <Input
                  id="email"
                  label="Email Address"
                  type="email"
                  disabled
                  value={profile.email}
                  leftIcon={<Mail className="h-4 w-4" />}
                  hint="Email address cannot be changed"
                />

                <Input
                  id="phone"
                  label="Phone Number"
                  type="tel"
                  value={profile.phone}
                  onChange={updateField("phone")}
                  placeholder="+1 (555) 000-0000"
                  leftIcon={<Phone className="h-4 w-4" />}
                />

                {/* Modern Date of Birth Picker */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#B8CDD7]">
                    Date of Birth
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowDobCalendar((o) => !o)}
                    className="input-field flex items-center justify-between text-left"
                  >
                    <span className="flex items-center gap-2.5">
                      <Calendar className="h-4 w-4 text-[#6BA3BE]" />
                      <span className={profile.date_of_birth ? "text-[#EEF5F8]" : "text-[#89AAB9]/75"}>
                        {profile.date_of_birth || "Select date of birth"}
                      </span>
                    </span>
                    <span className="text-xs font-semibold text-[#0C969C]">
                      {showDobCalendar ? "Close" : "Choose"}
                    </span>
                  </button>
                </div>
              </div>

              <AnimatePresence>
                {showDobCalendar && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <GlassCalendar
                      allowYearSelect
                      value={profile.date_of_birth}
                      maxDate={todayIso}
                      onChange={(d) => {
                        setSaveSuccess("");
                        setSaveError("");
                        setProfile((p) => ({ ...p, date_of_birth: d }));
                        setShowDobCalendar(false);
                      }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label
                  htmlFor="gender"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#B8CDD7]"
                >
                  Gender
                </label>
                <select
                  id="gender"
                  value={profile.gender}
                  onChange={updateField("gender")}
                  className="input-field cursor-pointer"
                >
                  <option value="">Select gender</option>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="other">Other</option>
                  <option value="prefer_not_to_say">Prefer not to say</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="address"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#B8CDD7]"
                >
                  Residential Address
                </label>
                <textarea
                  id="address"
                  rows={3}
                  value={profile.address}
                  onChange={updateField("address")}
                  placeholder="123 Health Ave, Suite 100"
                  className="input-field resize-none"
                />
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  loading={isSaving}
                  leftIcon={<Save className="h-4 w-4" />}
                >
                  {isSaving ? "Saving profile..." : "Save Profile Changes"}
                </Button>
              </div>
            </form>
          </GlassPanel>
        </motion.div>

        {/* Right Side Column: Care Accent Panel + Danger Zone */}
        <div className="space-y-6 lg:col-span-4">
          <GlassPanel
            padding="p-6"
            tone="tinted"
            className="flex flex-col items-center justify-center text-center"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow">
              <HeartPulse className="h-7 w-7" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-white">
              Your health journey is our priority
            </h3>
            <p className="mt-2 text-xs text-[#B8CDD7] leading-relaxed">
              Keeping your contact details up to date helps your care team coordinate appointments
              and follow-up reminders smoothly.
            </p>
            <div className="mt-5 flex items-center gap-2 rounded-full border border-[#6BA3BE]/25 bg-[#031716]/50 px-3 py-1.5 text-[11px] font-semibold text-[#97C3D6]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#0C969C]" />
              Protected Patient Account
            </div>
          </GlassPanel>

          <GlassPanel tone="danger" padding="p-6">
            <div className="flex items-start gap-3">
              <Trash2 className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" />
              <div>
                <h3 className="text-base font-bold text-white">Danger Zone</h3>
                <p className="mt-1 text-xs text-rose-100/80 leading-relaxed">
                  Permanently delete your patient account and all associated appointment history.
                </p>
              </div>
            </div>

            {deleteError && (
              <div className="mt-3 rounded-xl border border-rose-400/35 bg-[#031716]/70 p-3 text-xs font-medium text-rose-200">
                {deleteError}
              </div>
            )}

            <div className="mt-4">
              {!showDeleteConfirm ? (
                <Button variant="danger" size="sm" onClick={() => setShowDeleteConfirm(true)}>
                  Delete My Account
                </Button>
              ) : (
                <div className="space-y-3 rounded-2xl border border-rose-400/35 bg-[#031716]/80 p-4">
                  <p className="text-xs font-bold text-white">Confirm account deletion?</p>
                  <p className="text-xs text-rose-100/75 leading-relaxed">
                    All records, past appointments, and personal health data will be permanently
                    wiped.
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={isDeleting}
                      loading={isDeleting}
                      onClick={handleDeleteAccount}
                    >
                      {isDeleting ? "Deleting..." : "Confirm Delete"}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={isDeleting}
                      onClick={() => setShowDeleteConfirm(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </GlassPanel>
        </div>
      </div>
    </div>
  );
}
