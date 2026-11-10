import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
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
} from "lucide-react";
import Button from "../../components/Button.jsx";
import Input from "../../components/Input.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import ErrorState from "../../components/ErrorState.jsx";
import {
  getPatientProfile,
  updatePatientProfile,
  uploadPatientPhoto,
} from "../../services/patientService.js";
import { deleteMyAccount } from "../../services/authService.js";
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
      <div className="max-w-xl">
        <h1 className="text-2xl font-bold text-slate-900">Your Profile</h1>
        <div className="mt-6">
          <ErrorState
            title="Failed to load profile"
            description="We encountered an issue fetching your account details."
            onRetry={loadProfile}
          />
        </div>
      </div>
    );
  }

  const initials = (profile.full_name || "Patient")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Your Profile</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your personal information, profile photo, and security preferences.
        </p>
      </div>

      {saveSuccess && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800 sm:text-sm"
        >
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          <span>{saveSuccess}</span>
        </motion.div>
      )}

      {saveError && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-700 sm:text-sm"
        >
          <AlertCircle className="h-5 w-5 text-red-600 shrink-0" />
          <span>{saveError}</span>
        </motion.div>
      )}

      {/* Main Glass Profile Card */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        className="rounded-3xl border border-white/60 bg-white/85 p-8 shadow-glass backdrop-blur-md"
      >
        {/* Photo Upload Section */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-6 pb-6 border-b border-slate-100">
          <div className="relative h-20 w-20 flex-shrink-0">
            <div className="h-20 w-20 overflow-hidden rounded-2xl bg-gradient-to-br from-clinic-100 to-clinic-200 ring-4 ring-clinic-50">
              {profile.photo_url ? (
                <img src={profile.photo_url} alt="Profile" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xl font-bold text-clinic-700">
                  {initials}
                </div>
              )}
            </div>
            <label
              htmlFor="photo-upload"
              className="absolute -bottom-1 -right-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-clinic-600 text-white shadow-clinic hover:bg-clinic-700 transition-colors"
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
            <h2 className="text-base font-bold text-slate-900">{profile.full_name || "Patient"}</h2>
            <p className="text-xs text-slate-400 mt-0.5">JPG, PNG or WEBP up to 5MB</p>
            {photoError && <p className="text-xs text-red-600 mt-1">{photoError}</p>}
            {isUploadingPhoto && <p className="text-xs text-clinic-600 mt-1 font-semibold">Uploading photo...</p>}
          </div>
        </div>

        {/* Profile Information Form */}
        <form onSubmit={handleSave} className="mt-6 space-y-5">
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

            <Input
              id="dob"
              label="Date of Birth"
              type="date"
              value={profile.date_of_birth}
              onChange={updateField("date_of_birth")}
              leftIcon={<Calendar className="h-4 w-4" />}
            />
          </div>

          <div>
            <label htmlFor="gender" className="mb-2 block text-sm font-medium text-slate-700">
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
            <label htmlFor="address" className="mb-2 block text-sm font-medium text-slate-700">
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
      </motion.div>

      {/* Danger Zone: Account Deletion */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        className="rounded-3xl border border-red-200 bg-red-50/30 p-6 backdrop-blur-md"
      >
        <div className="flex items-start gap-3">
          <Trash2 className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-base font-bold text-red-900">Danger Zone</h3>
            <p className="mt-1 text-xs text-slate-500 leading-relaxed sm:text-sm">
              Permanently delete your patient account and all associated appointment history. This action cannot be reversed.
            </p>
          </div>
        </div>

        {deleteError && (
          <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {deleteError}
          </div>
        )}

        <div className="mt-4 pl-8">
          {!showDeleteConfirm ? (
            <Button
              variant="danger"
              size="sm"
              onClick={() => setShowDeleteConfirm(true)}
            >
              Delete My Account
            </Button>
          ) : (
            <div className="rounded-2xl border border-red-300 bg-white p-4 space-y-3 shadow-glass-sm">
              <p className="text-xs font-bold text-red-900 sm:text-sm">
                Confirm account deletion?
              </p>
              <p className="text-xs text-slate-500 leading-relaxed">
                All records, past appointments, and personal health data will be permanently wiped.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <Button
                  variant="danger"
                  size="sm"
                  disabled={isDeleting}
                  loading={isDeleting}
                  onClick={handleDeleteAccount}
                >
                  {isDeleting ? "Deleting..." : "Yes, Permanently Delete"}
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
      </motion.div>
    </div>
  );
}
