"use client";

import { KeyRound, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ApiError } from "@/lib/api";
import { forgotEmailSchema, newPasswordSchema, otpSchema } from "@/lib/validations/auth";
import { authService } from "@/services/auth.service";
import AuthCard from "./AuthCard";
import FormField, { FormMessage, SubmitButton } from "./FormField";

type Step = "email" | "otp" | "password" | "done";

const errorText = (e: unknown) => (e instanceof ApiError ? e.message : "Unable to reach the server. Please try again.");

/** 3 steps: email -> 6-digit code -> new password. */
export default function ForgotPasswordForm() {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [serverError, setServerError] = useState("");

  const emailForm = useForm({ resolver: zodResolver(forgotEmailSchema) });
  const otpForm = useForm({ resolver: zodResolver(otpSchema) });
  const pwForm = useForm({ resolver: zodResolver(newPasswordSchema) });

  const run = async (fn: () => Promise<void>) => {
    setServerError("");
    try {
      await fn();
    } catch (e) {
      setServerError(errorText(e));
    }
  };

  const footer = (
    <Link href="/login" className="font-semibold text-gold-600 hover:underline">Back to sign in</Link>
  );

  if (step === "done") {
    return (
      <AuthCard title="Password updated" subtitle="You can now sign in with your new password." footer={footer}>
        <FormMessage type="success">Your password has been reset.</FormMessage>
      </AuthCard>
    );
  }

  if (step === "email") {
    return (
      <AuthCard title="Forgot password" subtitle="We'll email you a 6-digit code." footer={footer}>
        <form
          noValidate
          className="space-y-4"
          onSubmit={emailForm.handleSubmit((v) =>
            run(async () => {
              await authService.forgotPassword(v.email);
              setEmail(v.email);
              setStep("otp");
            }),
          )}
        >
          {serverError && <FormMessage type="error">{serverError}</FormMessage>}
          <FormField icon={Mail} label="Email" type="email" autoComplete="email" error={emailForm.formState.errors.email?.message} {...emailForm.register("email")} />
          <SubmitButton loading={emailForm.formState.isSubmitting}>Send code</SubmitButton>
        </form>
      </AuthCard>
    );
  }

  if (step === "otp") {
    return (
      <AuthCard title="Enter the code" subtitle={`We sent a 6-digit code to ${email}.`} footer={footer}>
        <form
          noValidate
          className="space-y-4"
          onSubmit={otpForm.handleSubmit((v) =>
            run(async () => {
              await authService.verifyResetOtp(email, v.otp);
              setOtp(v.otp);
              setStep("password");
            }),
          )}
        >
          {serverError && <FormMessage type="error">{serverError}</FormMessage>}
          <FormField icon={KeyRound} label="6-digit code" inputMode="numeric" maxLength={6} autoComplete="one-time-code" error={otpForm.formState.errors.otp?.message} {...otpForm.register("otp")} />
          <SubmitButton loading={otpForm.formState.isSubmitting}>Verify code</SubmitButton>
        </form>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Set a new password" footer={footer}>
      <form
        noValidate
        className="space-y-4"
        onSubmit={pwForm.handleSubmit((v) =>
          run(async () => {
            await authService.resetPassword(email, otp, v.newPassword);
            setStep("done");
          }),
        )}
      >
        {serverError && <FormMessage type="error">{serverError}</FormMessage>}
        <FormField icon={Lock} label="New password" type="password" autoComplete="new-password" error={pwForm.formState.errors.newPassword?.message} {...pwForm.register("newPassword")} />
        <FormField icon={Lock} label="Confirm password" type="password" autoComplete="new-password" error={pwForm.formState.errors.confirmPassword?.message} {...pwForm.register("confirmPassword")} />
        <SubmitButton loading={pwForm.formState.isSubmitting}>Reset password</SubmitButton>
      </form>
    </AuthCard>
  );
}
