import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  Phone,
  Lock,
  Save,
  LogOut,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import PageHeader from "../../components/PageHeader.jsx";
import GlassPanel from "../../components/GlassPanel.jsx";
import Input from "../../components/Input.jsx";
import Button from "../../components/Button.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import ErrorState from "../../components/ErrorState.jsx";
import {
  getAdminProfile,
  updateAdminProfile,
  changeAdminPassword,
} from "../../services/adminService.js";
import { useAuth } from "../../hooks/useAuth.js";
import { fadeInUp } from "../../components/animations/variants.js";

export default function AdminProfile() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [profile, setProfile] = useState({ full_name: "", email: "", phone: "" });
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);

  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState("");
  const [profileError, setProfileError] = useState("");

  const [passwords, setPasswords] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });
  const [isSavingPass, setIsSavingPass] = useState(false);
  const [passSuccess, setPassSuccess] = useState("");
  const [passError, setPassError] = useState("");

  const loadProfile = useCallback(() => {
    setIsLoading(true);
    setFetchError(false);
    return getAdminProfile()
      .then((data) => {
        setProfile({
          full_name: data.full_name || "",
          email: data.email || "",
          phone: data.phone || "",
        });
      })
      .catch(() => setFetchError(true))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  async function handleSaveProfile(e) {
    e.preventDefault();
    setProfileSuccess("");
    setProfileError("");

    if (!profile.full_name.trim()) {
      setProfileError("Full name is required.");
      return;
    }

    setIsSavingProfile(true);
    try {
      const updated = await updateAdminProfile({
        full_name: profile.full_name.trim(),
        phone: profile.phone.trim() || "",
      });
      setProfile({
        full_name: updated.full_name || "",
        email: updated.email || "",
        phone: updated.phone || "",
      });
      setProfileSuccess("Administrator profile updated successfully.");
    } catch (err) {
      setProfileError(err.response?.data?.detail || "Unable to update profile.");
    } finally {
      setIsSavingProfile(false);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setPassSuccess("");
    setPassError("");

    if (passwords.new_password.length < 8) {
      setPassError("New password must be at least 8 characters long.");
      return;
    }
    if (passwords.new_password !== passwords.confirm_password) {
      setPassError("New passwords do not match.");
      return;
    }

    setIsSavingPass(true);
    try {
      await changeAdminPassword({
        current_password: passwords.current_password,
        new_password: passwords.new_password,
      });
      setPasswords({ current_password: "", new_password: "", confirm_password: "" });
      setPassSuccess("Administrator password changed successfully.");
    } catch (err) {
      const detail = err.response?.data?.detail;
      setPassError(
        typeof detail === "string"
          ? detail
          : Array.isArray(detail) && detail[0]?.msg
          ? detail[0].msg
          : "Unable to change password."
      );
    } finally {
      setIsSavingPass(false);
    }
  }

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  if (isLoading) return <LoadingState label="Loading admin profile..." />;

  if (fetchError) {
    return (
      <div className="max-w-2xl space-y-6">
        <PageHeader title="Admin Profile" />
        <ErrorState
          title="Unable to load administrator profile"
          description="Could not retrieve your admin account settings."
          onRetry={loadProfile}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Profile"
        badge={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6BA3BE]/30 bg-[#032F30]/75 px-3 py-1 text-xs font-semibold text-[#97C3D6]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0C969C]" />
            Administrator Account
          </span>
        }
        subtitle="Manage administrator profile details, update password credentials, or sign out."
        action={
          <Button
            variant="danger"
            size="sm"
            leftIcon={<LogOut className="h-4 w-4" />}
            onClick={handleLogout}
          >
            Log out
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Profile Information */}
        <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
          <GlassPanel padding="p-6 sm:p-7" tone="strong">
            <h2 className="text-base font-bold text-white">Profile Information</h2>
            <p className="mt-1 text-xs text-[#89AAB9]">
              Update your administrator display name and contact phone number.
            </p>

            <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
              <Input
                id="admin-full-name"
                label="Full Name"
                required
                value={profile.full_name}
                onChange={(e) => setProfile((p) => ({ ...p, full_name: e.target.value }))}
                leftIcon={<User className="h-4 w-4" />}
              />

              <Input
                id="admin-email"
                label="Email Address"
                type="email"
                disabled
                value={profile.email}
                leftIcon={<Mail className="h-4 w-4" />}
                hint="Primary administrator login email cannot be changed"
              />

              <Input
                id="admin-phone"
                label="Phone Number"
                type="tel"
                value={profile.phone}
                onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                placeholder="+91 90000 00000"
                leftIcon={<Phone className="h-4 w-4" />}
              />

              {profileSuccess && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/15 p-3 text-xs font-semibold text-emerald-100">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                  <span>{profileSuccess}</span>
                </div>
              )}
              {profileError && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-400/35 bg-rose-500/15 p-3 text-xs font-semibold text-rose-100">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" />
                  <span>{profileError}</span>
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                size="md"
                loading={isSavingProfile}
                disabled={isSavingProfile}
                leftIcon={<Save className="h-4 w-4" />}
              >
                {isSavingProfile ? "Saving..." : "Save Profile"}
              </Button>
            </form>
          </GlassPanel>
        </motion.div>

        {/* Change Password */}
        <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
          <GlassPanel padding="p-6 sm:p-7" tone="strong">
            <h2 className="text-base font-bold text-white">Security &amp; Password</h2>
            <p className="mt-1 text-xs text-[#89AAB9]">
              Verify your current password before setting a new administrator password.
            </p>

            <form onSubmit={handleChangePassword} className="mt-5 space-y-4">
              <Input
                id="admin-current-password"
                label="Current Password"
                type="password"
                required
                value={passwords.current_password}
                onChange={(e) =>
                  setPasswords((p) => ({ ...p, current_password: e.target.value }))
                }
                leftIcon={<Lock className="h-4 w-4" />}
              />

              <Input
                id="admin-new-password"
                label="New Password"
                type="password"
                required
                value={passwords.new_password}
                onChange={(e) => setPasswords((p) => ({ ...p, new_password: e.target.value }))}
                placeholder="At least 8 characters"
                leftIcon={<Lock className="h-4 w-4" />}
              />

              <Input
                id="admin-confirm-password"
                label="Confirm New Password"
                type="password"
                required
                value={passwords.confirm_password}
                onChange={(e) =>
                  setPasswords((p) => ({ ...p, confirm_password: e.target.value }))
                }
                leftIcon={<Lock className="h-4 w-4" />}
              />

              {passSuccess && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/15 p-3 text-xs font-semibold text-emerald-100">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                  <span>{passSuccess}</span>
                </div>
              )}
              {passError && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-400/35 bg-rose-500/15 p-3 text-xs font-semibold text-rose-100">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" />
                  <span>{passError}</span>
                </div>
              )}

              <Button
                type="submit"
                variant="secondary"
                size="md"
                loading={isSavingPass}
                disabled={isSavingPass}
                leftIcon={<Lock className="h-4 w-4" />}
              >
                {isSavingPass ? "Updating password..." : "Change Password"}
              </Button>
            </form>
          </GlassPanel>
        </motion.div>
      </div>
    </div>
  );
}
