import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { login } from "../../api/auth";
import { useAuthStore } from "../../store/authStore";

import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import AuthShell from "./AuthShell";

/* ─── Validation ─────────────────────────────────────────── */
const schema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});
type FormData = z.infer<typeof schema>;

/* ─── Page ───────────────────────────────────────────────── */
export default function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setApiError(null);
    try {
      const res = await login(data.email, data.password);
      setAuth(res, res.token);
      navigate("/app/dashboard", { replace: true });
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setApiError(
        axiosErr.response?.data?.message ??
        "Invalid email or password. Please try again."
      );
    }
  };

  return (
    <AuthShell>
      <h1 className="font-display text-[28px] font-bold leading-tight tracking-tight">Welcome back</h1>
      <p className="mt-2 text-[13px] leading-relaxed text-ink-secondary">
        Sign in to your studio workspace.
      </p>

      {apiError && (
        <div role="alert" className="mt-7 flex items-start gap-2.5 rounded-sm border border-danger/30 bg-danger-soft p-3 text-[13px] font-medium text-danger">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{apiError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-7 flex flex-col gap-4">
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="Enter your email address"
          registration={register("email")}
          error={errors.email?.message}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          registration={register("password")}
          error={errors.password?.message}
        />
        <Button type="submit" isLoading={isSubmitting} loadingText="Signing in..." className="mt-1">
          Continue
        </Button>
      </form>

      <p className="mt-7 text-[13px] text-ink-secondary">
        New to Pixara?{" "}
        <Link to="/register" className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
