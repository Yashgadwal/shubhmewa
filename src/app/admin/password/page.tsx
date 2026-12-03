import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession, getAdminPasswordMetadata } from "@/lib/actions";
import ChangePasswordForm from "@/components/ChangePasswordForm";

export const revalidate = 0;

export default async function AdminPasswordPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const meta = await getAdminPasswordMetadata();

  return (
    <div className="space-y-6 font-sans">
      <div>
        <h1 className="font-serif-editorial text-3xl text-brand-green font-bold">
          Change Admin Password
        </h1>
        <p className="text-xs text-brand-muted mt-1 leading-relaxed">
          Update the login password for your ShubhMewa Admin Panel to keep store operations secure.
        </p>
      </div>

      <ChangePasswordForm
        adminEmail={session.email}
        isCustomPasswordSet={meta.isCustomPasswordSet}
        lastUpdatedAt={meta.updatedAt}
      />
    </div>
  );
}
