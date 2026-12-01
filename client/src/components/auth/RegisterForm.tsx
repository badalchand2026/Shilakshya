"use client";

import { Lock, Mail, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ApiError } from "@/lib/api";
import { postLoginPath } from "@/lib/auth-redirect";
import { registerSchema, type RegisterValues } from "@/lib/validations/auth";
import { useAuth } from "@/providers/AuthProvider";
import AuthCard from "./AuthCard";
import FormField, { FormMessage, SubmitButton } from "./FormField";

export default function RegisterForm() {
  const { register: signUp } = useAuth();
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) });

  const onSubmit = handleSubmit(async ({ fullName, email, password }) => {
    setServerError("");
    try {
      const user = await signUp(fullName, email, password);
      router.replace(postLoginPath(user.role, next));
    } catch (e) {
      if (e instanceof ApiError) {
        // Map backend field errors onto the form when present.
        e.fieldErrors.forEach(({ field, message }) => {
          if (field === "fullName" || field === "email" || field === "password") setError(field, { message });
        });
        setServerError(e.message);
      } else {
        setServerError("Unable to reach the server. Please try again.");
      }
    }
  });

  return (
    <AuthCard
      title="Create your account"
      subtitle="Sign up to get started"
      footer={
        <>
          Already have an account?{" "}
          <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"} className="font-semibold text-gold-600 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {serverError && <FormMessage type="error">{serverError}</FormMessage>}
        <FormField icon={UserRound} label="Full name" autoComplete="name" error={errors.fullName?.message} {...register("fullName")} />
        <FormField icon={Mail} label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
        <FormField icon={Lock} label="Password" type="password" autoComplete="new-password" error={errors.password?.message} {...register("password")} />
        <FormField icon={Lock} label="Confirm password" type="password" autoComplete="new-password" error={errors.confirmPassword?.message} {...register("confirmPassword")} />
        <SubmitButton loading={isSubmitting}>Create account</SubmitButton>
      </form>
    </AuthCard>
  );
}
