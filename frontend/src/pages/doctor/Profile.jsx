import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  Phone,
  Stethoscope,
  Award,
  Briefcase,
  MessageSquare,
  Camera,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Save,
  ShieldCheck,
} from "lucide-react";
import Input from "../../components/Input.jsx";
import Button from "../../components/Button.jsx";
import PageHeader from "../../components/PageHeader.jsx";
import GlassPanel from "../../components/GlassPanel.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import ErrorState from "../../components/ErrorState.jsx";
import {
  getDoctorOwnProfile,
  updateDoctorProfile,
  uploadDoctorPhoto,
} from "../../services/doctorService.js";
import { deleteMyAccount } from "../../services/authService.js";
import { useAuth } from "../../hooks/useAuth.js";
import { resolveMediaUrl } from "../../utils/constants.js";
import { fadeInUp } from "../../components/animations/variants.js";

export default function Profile() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const fileInputRef = useRef(null);

  const [profile, setProfile] = useState({
    full_name: "",
    email: "",
    phone: "",
    specialization: "",
    qualification: "",
    experience_years: "",
    consultation_info: "",
    photo_url: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState("");
  const [saveError, setSaveError] = useState("");

  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoError, setPhotoError] = useState("");

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const loadProfile = async () => {
    setIsLoading(true);
    setFetchError(false);
    try {
      const data = await getDoctorOwnProfile();
      setProfile({
        full_name: data.full_name || "",
        email: data.email || "",
        phone: data.phone || "",
        specialization: data.specialization || "",
        qualification: data.qualification || "",
        experience_years: data.experience_years ?? "",
        consultation_info: data.consultation_info || "",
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

  async function handleSave(e) {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess("");
    setSaveError("");

    try {
      const payload = {
        full_name: profile.full_name.trim(),
        phone: profile.phone.trim() || null,
        specialization: profile.specialization.trim() || null,
        qualification: profile.qualification.trim() || null,
        experience_years:
          profile.experience_years !== "" && profile.experience_years !== null
            ? parseInt(profile.experience_years, 10)
            : null,
        consultation_info: profile.consultation_info.trim() || null,
        photo_url: profile.photo_url.trim() || null,
      };

      const updated = await updateDoctorProfile(payload);
      setProfile({
        full_name: updated.full_name || "",
        email: updated.email || "",
        phone: updated.phone || "",
        specialization: updated.specialization || "",
        qualification: updated.qualification || "",
        experience_years: updated.experience_years ?? "",
        consultation_info: updated.consultation_info || "",
        photo_url: updated.photo_url || "",
      });
      setSaveSuccess(
        "Your doctor profile has been saved. Updated credentials are now visible in the clinic directory."
      );
    } catch (err) {
      const detail = err.response?.data?.detail;
      setSaveError(detail || "We couldn't save your profile changes. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  function handlePhotoFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError("");
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setPhotoError("Please select a JPG, PNG, or WEBP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("Image must be under 5 MB.");
      return;
    }
    setPhotoPreview(URL.createObjectURL(file));
    handlePhotoUpload(file);
  }

  async function handlePhotoUpload(file) {
    setIsUploadingPhoto(true);
    setPhotoError("");
    try {
      const result = await uploadDoctorPhoto(file);
      setProfile((p) => ({ ...p, photo_url: result.photo_url || "" }));
      setSaveSuccess("Profile photo updated successfully.");
    } catch (err) {
      const detail = err.response?.data?.detail;
      setPhotoError(detail || "Failed to upload photo. Please try again.");
      setPhotoPreview(null);
    } finally {
      setIsUploadingPhoto(false);
    }
  }

  async function handleDeleteAccount() {
    if (deleteConfirmText !== "DELETE") return;
    setIsDeleting(true);
    setDeleteError("");
    try {
      await deleteMyAccount();
      logout();
      navigate("/login", { replace: true });
    } catch (err) {
      const detail = err.response?.data?.detail;
      setDeleteError(detail || "Could not delete account. Please try again.");
      setIsDeleting(false);
    }
  }

  const currentPhoto = photoPreview || resolveMediaUrl(profile.photo_url);

  if (isLoading) return <LoadingState label="Loading physician profile..." />;

  if (fetchError) {
    return (
      <div className="max-w-xl space-y-6">
        <PageHeader title="Physician Profile" />
        <ErrorState
          title="Failed to load profile"
          description="We encountered an issue fetching your doctor details from the database."
          onRetry={loadProfile}
        />
      </div>
    );
  }

  const initials = (profile.full_name || "Doctor")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Physician Profile"
        subtitle="Professional medical credentials and consultation parameters presented to patients across the clinic."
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

      <div className="grid gap-6 lg:grid-cols-12">
        <motion.div initial="hidden" animate="visible" variants={fadeInUp} className="lg:col-span-8">
          <GlassPanel padding="p-6 sm:p-8">
            <div className="flex flex-col gap-5 border-b border-[#6BA3BE]/20 pb-6 sm:flex-row sm:items-center">
              <div className="relative h-20 w-20 flex-shrink-0">
                <div className="h-20 w-20 overflow-hidden rounded-2xl bg-gradient-to-br from-[#0A7075] to-[#274D60] ring-2 ring-[#6BA3BE]/40 shadow-sm">
                  {currentPhoto ? (
                    <img src={currentPhoto} alt="Doctor" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xl font-bold text-white">
                      {initials}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute -bottom-1 -right-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow transition-transform hover:scale-105"
                  title="Change Photo"
                >
                  <Camera className="h-3.5 w-3.5" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={handlePhotoFileChange}
                  disabled={isUploadingPhoto}
                />
              </div>

              <div>
                <h2 className="text-lg font-bold text-white">
                  Dr. {profile.full_name || "Doctor"}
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

            <form onSubmit={handleSave} className="mt-6 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  id="full_name"
                  label="Full Name"
                  required
                  value={profile.full_name}
                  onChange={updateField("full_name")}
                  leftIcon={<User className="h-4 w-4" />}
                />

                <Input
                  id="email"
                  label="Registered Email"
                  type="email"
                  disabled
                  value={profile.email}
                  leftIcon={<Mail className="h-4 w-4" />}
                  hint="Email address cannot be changed"
                />

                <Input
                  id="phone"
                  label="Clinic Phone Number"
                  type="tel"
                  value={profile.phone}
                  onChange={updateField("phone")}
                  placeholder="+1 (555) 000-0000"
                  leftIcon={<Phone className="h-4 w-4" />}
                />

                <Input
                  id="specialization"
                  label="Medical Specialization"
                  required
                  value={profile.specialization}
                  onChange={updateField("specialization")}
                  placeholder="e.g. Cardiology, Dermatology"
                  leftIcon={<Stethoscope className="h-4 w-4" />}
                />

                <Input
                  id="qualification"
                  label="Medical Qualifications"
                  value={profile.qualification}
                  onChange={updateField("qualification")}
                  placeholder="e.g. MD, MBBS, FACC"
                  leftIcon={<Award className="h-4 w-4" />}
                />

                <Input
                  id="experience_years"
                  label="Years of Clinical Experience"
                  type="number"
                  min="0"
                  value={profile.experience_years}
                  onChange={updateField("experience_years")}
                  placeholder="e.g. 10"
                  leftIcon={<Briefcase className="h-4 w-4" />}
                />
              </div>

              <Input
                id="consultation_info"
                label="Consultation Format"
                value={profile.consultation_info}
                onChange={updateField("consultation_info")}
                placeholder="e.g. In-person & Video consultations"
                leftIcon={<MessageSquare className="h-4 w-4" />}
              />

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  loading={isSaving}
                  leftIcon={<Save className="h-4 w-4" />}
                >
                  {isSaving ? "Saving credentials..." : "Save Professional Profile"}
                </Button>
              </div>
            </form>
          </GlassPanel>
        </motion.div>

        {/* Right Side Column: Practitioner Summary + Danger Zone */}
        <div className="space-y-6 lg:col-span-4">
          <GlassPanel
            padding="p-6"
            tone="tinted"
            className="flex flex-col items-center justify-center text-center"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow">
              <Stethoscope className="h-7 w-7" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-white">
              Directory Profile Sync
            </h3>
            <p className="mt-2 text-xs text-[#B8CDD7] leading-relaxed">
              Changes to your specialization, qualifications, and consultation format immediately
              update your public and patient directory listing.
            </p>
            <div className="mt-5 flex items-center gap-2 rounded-full border border-[#6BA3BE]/25 bg-[#031716]/50 px-3 py-1.5 text-[11px] font-semibold text-[#97C3D6]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#0C969C]" />
              Active Clinic Practitioner
            </div>
          </GlassPanel>

          <GlassPanel tone="danger" padding="p-6">
            <div className="flex items-start gap-3">
              <Trash2 className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" />
              <div>
                <h3 className="text-base font-bold text-white">Danger Zone</h3>
                <p className="mt-1 text-xs text-rose-100/80 leading-relaxed">
                  Permanently delete your doctor account and all medical records. This cannot be
                  undone.
                </p>
              </div>
            </div>

            <div className="mt-4">
              {!showDeleteConfirm ? (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    setShowDeleteConfirm(true);
                    setDeleteError("");
                    setDeleteConfirmText("");
                  }}
                >
                  Delete My Doctor Account
                </Button>
              ) : (
                <div className="space-y-3 rounded-2xl border border-rose-400/35 bg-[#031716]/80 p-4">
                  <p className="text-xs font-bold text-white">
                    Type{" "}
                    <span className="rounded bg-rose-500/25 px-1.5 py-0.5 font-mono text-rose-200">
                      DELETE
                    </span>{" "}
                    to confirm permanent account deletion.
                  </p>
                  <input
                    type="text"
                    value={deleteConfirmText}
                    onChange={(e) => setDeleteConfirmText(e.target.value)}
                    placeholder="Type DELETE here"
                    className="input-field"
                  />
                  {deleteError && (
                    <p className="text-xs font-semibold text-rose-300">{deleteError}</p>
                  )}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={deleteConfirmText !== "DELETE" || isDeleting}
                      loading={isDeleting}
                      onClick={handleDeleteAccount}
                    >
                      {isDeleting ? "Deleting..." : "Confirm Permanent Deletion"}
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
