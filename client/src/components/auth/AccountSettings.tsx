"use client";

import { Lock, UserRound } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ApiError } from "@/lib/api";
import { changePasswordSchema, profileSchema } from "@/lib/validations/auth";
import { useAuth } from "@/providers/AuthProvider";
import { authService } from "@/services/auth.service";
import FormField, { FormMessage, SubmitButton } from "./FormField";

const errorText = (e: unknown) => (e instanceof ApiError ? e.message : "Something went wrong. Please try again.");

export default function AccountSettings() {
  const { user, setUser } = useAuth();
  const [profileMsg, setProfileMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [pwMsg, setPwMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const profile = useForm({ resolver: zodResolver(profileSchema), defaultValues: { fullName: user?.fullName ?? "" } });
  const password = useForm({ resolver: zodResolver(changePasswordSchema) });

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <section className="rounded-xl border border-ice-100 p-6">
        <h2 className="mb-1 text-xl font-bold">Profile</h2>
        <p className="mb-4 text-sm text-navy-700">
          {user?.email} · <span className="font-semibold">{user?.role}</span>
        </p>
        <form
          noValidate
          className="space-y-4"
          onSubmit={profile.handleSubmit(async (v) => {
            setProfileMsg(null);
            try {
              const { data } = await authService.updateProfile(v.fullName);
              setUser(data.user);
              setProfileMsg({ type: "success", text: "Profile updated." });
            } catch (e) {
              setProfileMsg({ type: "error", text: errorText(e) });
            }
          })}
        >
          {profileMsg && <FormMessage type={profileMsg.type}>{profileMsg.text}</FormMessage>}
          <FormField icon={UserRound} label="Full name" error={profile.formState.errors.fullName?.message} {...profile.register("fullName")} />
          <SubmitButton loading={profile.formState.isSubmitting}>Save changes</SubmitButton>
        </form>
      </section>

      <section className="rounded-xl border border-ice-100 p-6">
        <h2 className="mb-4 text-xl font-bold">Change password</h2>
        <form
          noValidate
          className="space-y-4"
          onSubmit={password.handleSubmit(async (v) => {
            setPwMsg(null);
            try {
              await authService.changePassword(v.currentPassword, v.newPassword);
              password.reset();
              setPwMsg({ type: "success", text: "Password changed." });
            } catch (e) {
              setPwMsg({ type: "error", text: errorText(e) });
            }
          })}
        >
          {pwMsg && <FormMessage type={pwMsg.type}>{pwMsg.text}</FormMessage>}
          <FormField icon={Lock} label="Current password" type="password" autoComplete="current-password" error={password.formState.errors.currentPassword?.message} {...password.register("currentPassword")} />
          <FormField icon={Lock} label="New password" type="password" autoComplete="new-password" error={password.formState.errors.newPassword?.message} {...password.register("newPassword")} />
          <SubmitButton loading={password.formState.isSubmitting}>Update password</SubmitButton>
        </form>
      </section>
    </div>
  );
}
