"use client";

import { Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ApiError } from "@/lib/api";
import { postLoginPath } from "@/lib/auth-redirect";
import { loginSchema, type LoginValues } from "@/lib/validations/auth";
import { useAuth } from "@/providers/AuthProvider";
import AuthCard from "./AuthCard";
import FormField, { FormMessage, SubmitButton } from "./FormField";

export default function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  const onSubmit = handleSubmit(async ({ email, password }) => {
    setServerError("");
    try {
      const user = await login(email, password);
      router.replace(postLoginPath(user.role, next));
    } catch (e) {
      setServerError(e instanceof ApiError ? e.message : "Unable to reach the server. Please try again.");
    }
  });

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to your account"
      footer={
        <>
          New here?{" "}
          <Link href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"} className="font-semibold text-gold-600 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {serverError && <FormMessage type="error">{serverError}</FormMessage>}
        <FormField icon={Mail} label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
        <FormField icon={Lock} label="Password" type="password" autoComplete="current-password" error={errors.password?.message} {...register("password")} />
        <div className="text-right text-sm">
          <Link href="/forgot-password" className="text-navy-700 hover:underline">Forgot password?</Link>
        </div>
        <SubmitButton loading={isSubmitting}>Sign in</SubmitButton>
      </form>
    </AuthCard>
  );
}
