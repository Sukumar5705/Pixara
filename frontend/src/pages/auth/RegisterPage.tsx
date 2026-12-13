import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { register as registerApi } from "../../api/auth";

import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import AuthShell from "./AuthShell";

/* ─── Validation ─────────────────────────────────────────── */
const schema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Please enter a valid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type FormData = z.infer<typeof schema>;

/* ─── Page ───────────────────────────────────────────────── */
export default function RegisterPage() {
  const navigate = useNavigate();
  const [apiError, setApiError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setApiError(null);
    try {
      await registerApi(data.name, data.email, data.password);
      setDone(true);
      setTimeout(() => navigate("/login", { replace: true }), 2200);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setApiError(
        axiosErr.response?.data?.message ??
        "Registration failed. Please check your details and try again."
      );
    }
  };

  /* ── Success state ── */
  if (done) {
    return (
      <AuthShell>
        <h1 className="font-display text-[28px] font-bold leading-tight tracking-tight">You're in</h1>
        <p className="mt-2 text-[13px] leading-relaxed text-ink-secondary">
          Your account is ready. Taking you to sign in…
        </p>
        <div className="mt-8">
          <Button onClick={() => navigate("/login", { replace: true })}>Sign in now</Button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <h1 className="font-display text-[28px] font-bold leading-tight tracking-tight">Create your account</h1>
      <p className="mt-2 text-[13px] leading-relaxed text-ink-secondary">
        Set up a workspace for your events, your team and your client galleries.
      </p>

      {apiError && (
        <div role="alert" className="mt-7 flex items-start gap-2.5 rounded-sm border border-danger/30 bg-danger-soft p-3 text-[13px] font-medium text-danger">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{apiError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-7 flex flex-col gap-4">
        <Input
          label="Full name"
          type="text"
          autoComplete="name"
          placeholder="Your name"
          registration={register("name")}
          error={errors.name?.message}
        />
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@studio.com"
          registration={register("email")}
          error={errors.email?.message}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 6 characters"
          registration={register("password")}
          error={errors.password?.message}
        />
        <Input
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          placeholder="Repeat your password"
          registration={register("confirmPassword")}
          error={errors.confirmPassword?.message}
        />
        <Button type="submit" isLoading={isSubmitting} loadingText="Creating account..." className="mt-1">
          Create account
        </Button>
      </form>

      <p className="mt-7 text-[13px] text-ink-secondary">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
