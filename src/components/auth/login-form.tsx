"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sprout,
  AlertCircle,
  ArrowLeft,
  ShieldCheck,
  Store,
} from "lucide-react";

interface LoginFormProps {
  callbackUrl?: string;
}

export function LoginForm({ callbackUrl }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await signIn("credentials", {
        email: email.trim(),
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("Email atau kata sandi tidak sesuai, atau akun kios sedang nonaktif.");
        setLoading(false);
        return;
      }

      // Ambil sesi terbaru untuk menentukan tujuan redirect berdasarkan role
      const sessionRes = await fetch("/api/auth/session");
      const session = await sessionRes.json();
      const role = session?.user?.role;

      if (callbackUrl && callbackUrl.startsWith("/")) {
        router.push(callbackUrl);
      } else if (role === "ADMIN_DINAS") {
        router.push("/admin");
      } else if (role === "KIOS") {
        router.push("/kios");
      } else {
        router.push("/");
      }
      router.refresh();
    } catch {
      setError("Terjadi gangguan jaringan saat mencoba masuk. Silakan coba lagi.");
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword("password123");
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-emerald-700 mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Portal Publik
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm">
              <Sprout className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
                Masuk Petugas SIMPUK
              </h1>
              <p className="text-sm text-slate-500">
                Admin Dinas Pertanian &amp; Pengelola Kios Resmi
              </p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800"
            >
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Email Petugas <span className="text-rose-600">*</span>
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="username"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="next"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@simpuk.id"
                  className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Kata Sandi <span className="text-rose-600">*</span>
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  enterKeyHint="done"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-12 text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
                <button
                  type="button"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-emerald-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex h-12 w-full items-center justify-center rounded-xl bg-emerald-700 px-4 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:opacity-60"
            >
              {loading ? "Memverifikasi..." : "Masuk ke Sistem"}
            </button>
          </form>

          {/* Akun Demo Cepat (Skenario Desa Silo) */}
          <div className="mt-6 border-t border-slate-200 pt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Akun Demo Simulasi (Desa Silo, Jember)
            </p>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => fillDemo("admin@simpuk.id")}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs transition hover:border-emerald-300 hover:bg-emerald-50/50"
              >
                <span className="flex items-center gap-2 font-semibold text-slate-800">
                  <ShieldCheck className="h-4 w-4 text-emerald-700" />
                  Admin Dinas Pertanian
                </span>
                <span className="font-mono text-slate-500">admin@simpuk.id</span>
              </button>

              <button
                type="button"
                onClick={() => fillDemo("kios.silo@simpuk.id")}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs transition hover:border-emerald-300 hover:bg-emerald-50/50"
              >
                <span className="flex items-center gap-2 font-semibold text-slate-800">
                  <Store className="h-4 w-4 text-emerald-700" />
                  UD Tani Makmur Silo
                </span>
                <span className="font-mono text-slate-500">kios.silo@simpuk.id</span>
              </button>

              <button
                type="button"
                onClick={() => fillDemo("kios.garahan@simpuk.id")}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs transition hover:border-emerald-300 hover:bg-emerald-50/50"
              >
                <span className="flex items-center gap-2 font-semibold text-slate-800">
                  <Store className="h-4 w-4 text-emerald-700" />
                  Kios Sumber Rejeki Garahan
                </span>
                <span className="font-mono text-slate-500">kios.garahan@simpuk.id</span>
              </button>
            </div>
            <p className="mt-2.5 text-center text-xs text-slate-500">
              Kata sandi demo: <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-800">password123</code>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
