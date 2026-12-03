"use client";

import React, { useState } from "react";
import { changeAdminPassword } from "@/lib/actions";
import { Lock, KeyRound, Eye, EyeOff, CheckCircle, AlertCircle, Loader2, ShieldCheck } from "lucide-react";

interface ChangePasswordFormProps {
  adminEmail: string;
  isCustomPasswordSet: boolean;
  lastUpdatedAt: string | null;
}

export default function ChangePasswordForm({
  adminEmail,
  isCustomPasswordSet: initialCustomSet,
  lastUpdatedAt: initialUpdatedAt,
}: ChangePasswordFormProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [isCustomSet, setIsCustomSet] = useState(initialCustomSet);
  const [lastUpdatedAt, setLastUpdatedAt] = useState(initialUpdatedAt);

  const meetsMinLength = newPassword.length >= 6;
  const passwordsMatch = confirmPassword.length > 0 && newPassword === confirmPassword;
  const differsFromCurrent = currentPassword.length > 0 && newPassword.length > 0 && newPassword !== currentPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setErrorMsg("Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 6) {
      setErrorMsg("New password must be at least 6 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg("New password and confirmation do not match.");
      return;
    }

    if (newPassword === currentPassword) {
      setErrorMsg("New password must be different from your current password.");
      return;
    }

    setLoading(true);
    try {
      const res = await changeAdminPassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });

      if (res.success) {
        setSuccessMsg(res.message || "Admin password updated successfully!");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setIsCustomSet(true);
        setLastUpdatedAt(new Date().toISOString());
      } else {
        setErrorMsg(res.error || "Failed to update password.");
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Something went wrong while updating the password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Main Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-8 bg-white border border-brand-cream-dark/30 rounded-2xl p-6 md:p-8 space-y-6 shadow-xs"
      >
        <div className="border-b border-brand-cream-light pb-3 flex items-center justify-between">
          <h3 className="text-xs font-bold tracking-wider text-brand-gold uppercase flex items-center gap-1.5">
            <KeyRound className="w-4 h-4" />
            Update Admin Credentials
          </h3>
          <span className="text-[10px] font-semibold text-brand-muted bg-brand-cream-light/60 px-2.5 py-1 rounded-full border border-brand-cream-dark/20">
            Account: {adminEmail}
          </span>
        </div>

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center gap-2.5 text-xs font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl flex items-center gap-2.5 text-xs font-semibold">
            <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        <div className="space-y-4">
          {/* Current Password */}
          <div className="space-y-1.5">
            <label
              htmlFor="currentPassword"
              className="text-[10px] uppercase tracking-wider font-bold text-brand-green block"
            >
              Current Password *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-brand-muted absolute left-3.5 top-3" />
              <input
                id="currentPassword"
                type={showCurrent ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                placeholder="Enter your current admin password"
                className="w-full border border-brand-cream-dark/50 pl-10 pr-10 py-2.5 rounded-xl text-xs focus:outline-none focus:border-brand-gold text-brand-green bg-brand-cream-light/10"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((v) => !v)}
                aria-label={showCurrent ? "Hide current password" : "Show current password"}
                className="absolute right-3 top-2.5 text-brand-muted hover:text-brand-green transition-colors cursor-pointer"
              >
                {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* New Password */}
          <div className="space-y-1.5">
            <label
              htmlFor="newPassword"
              className="text-[10px] uppercase tracking-wider font-bold text-brand-green block"
            >
              New Password *
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-brand-muted absolute left-3.5 top-3" />
              <input
                id="newPassword"
                type={showNew ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={6}
                placeholder="Enter new password (min. 6 characters)"
                className="w-full border border-brand-cream-dark/50 pl-10 pr-10 py-2.5 rounded-xl text-xs focus:outline-none focus:border-brand-gold text-brand-green bg-brand-cream-light/10"
              />
              <button
                type="button"
                onClick={() => setShowNew((v) => !v)}
                aria-label={showNew ? "Hide new password" : "Show new password"}
                className="absolute right-3 top-2.5 text-brand-muted hover:text-brand-green transition-colors cursor-pointer"
              >
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Confirm New Password */}
          <div className="space-y-1.5">
            <label
              htmlFor="confirmPassword"
              className="text-[10px] uppercase tracking-wider font-bold text-brand-green block"
            >
              Confirm New Password *
            </label>
            <div className="relative">
              <ShieldCheck className="w-4 h-4 text-brand-muted absolute left-3.5 top-3" />
              <input
                id="confirmPassword"
                type={showConfirm ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                placeholder="Re-enter your new password"
                className="w-full border border-brand-cream-dark/50 pl-10 pr-10 py-2.5 rounded-xl text-xs focus:outline-none focus:border-brand-gold text-brand-green bg-brand-cream-light/10"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                className="absolute right-3 top-2.5 text-brand-muted hover:text-brand-green transition-colors cursor-pointer"
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-brand-cream-dark/20 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="bg-brand-green hover:bg-brand-green/95 text-brand-cream-light py-3 px-8 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-md transition-all disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-brand-gold" />
                <span>Updating Password...</span>
              </>
            ) : (
              <>
                <KeyRound className="w-4 h-4 text-brand-gold" />
                <span>Update Password</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Security Guidelines Card */}
      <div className="lg:col-span-4 space-y-4">
        <div className="bg-white border border-brand-cream-dark/30 rounded-2xl p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2 border-b border-brand-cream-light pb-3">
            <ShieldCheck className="w-4 h-4 text-brand-gold" />
            <h3 className="text-xs font-bold tracking-wider text-brand-green uppercase">
              Password Security
            </h3>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className={`flex items-center gap-2 ${meetsMinLength ? "text-emerald-700 font-semibold" : "text-brand-muted"}`}>
              <CheckCircle className={`w-3.5 h-3.5 shrink-0 ${meetsMinLength ? "text-emerald-600" : "text-brand-cream-dark"}`} />
              <span>At least 6 characters long</span>
            </div>
            <div className={`flex items-center gap-2 ${differsFromCurrent ? "text-emerald-700 font-semibold" : "text-brand-muted"}`}>
              <CheckCircle className={`w-3.5 h-3.5 shrink-0 ${differsFromCurrent ? "text-emerald-600" : "text-brand-cream-dark"}`} />
              <span>Different from current password</span>
            </div>
            <div className={`flex items-center gap-2 ${passwordsMatch ? "text-emerald-700 font-semibold" : "text-brand-muted"}`}>
              <CheckCircle className={`w-3.5 h-3.5 shrink-0 ${passwordsMatch ? "text-emerald-600" : "text-brand-cream-dark"}`} />
              <span>Confirmation matches new password</span>
            </div>
          </div>

          <div className="pt-3 border-t border-brand-cream-light text-[11px] text-brand-muted space-y-1.5">
            <p>
              <strong className="text-brand-green">Status:</strong>{" "}
              {isCustomSet ? (
                <span className="text-emerald-700 font-semibold">Custom Password Active</span>
              ) : (
                <span className="text-amber-700 font-semibold">Default Password Active</span>
              )}
            </p>
            {lastUpdatedAt && (
              <p>
                <strong className="text-brand-green">Last Changed:</strong>{" "}
                {new Date(lastUpdatedAt).toLocaleString("en-IN", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
