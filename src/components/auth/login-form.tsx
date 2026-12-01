"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Lock, Mail, AlertCircle, ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { ImageSlot } from "@/components/ui/image-slot";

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

  return (
    <div className="min-h-screen bg-[#F7F5F0] flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-[#E4E0D8] bg-white overflow-hidden shadow-[0_12px_36px_rgba(26,25,22,0.06)] animate-hero-rise">
        {/* Left Image Panel */}
        <div className="relative lg:col-span-6 min-h-[240px] lg:min-h-[540px] bg-[#132A1C] flex flex-col justify-between p-7 sm:p-9 overflow-hidden">
          <div className="absolute inset-0">
            <ImageSlot
              src="/images/login-bg.jpg"
              alt="Visual pertanian SIMPUK"
              placeholderPath="public/images/login-bg.jpg"
              variant="login"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0D1A12]/85 via-[#0D1A12]/35 to-[#0D1A12]/30"
            />
          </div>

          <div className="relative z-10">
            <BrandLogo size="sm" inverted />
          </div>

          <div className="relative z-10 mt-12">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-white leading-tight">
              Selamat datang kembali
            </h1>
            <p className="mt-2.5 max-w-[34ch] text-sm leading-relaxed text-white/80">
              Masuk ke portal petugas untuk mengelola distribusi, stok kios, dan
              pengawasan pupuk bersubsidi.
            </p>
          </div>
        </div>

        {/* Right Minimalist Form Panel */}
        <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 self-start text-xs font-medium text-[#6E695E] hover:text-[#166534] mb-8 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            Kembali ke beranda
          </Link>

          <div className="mb-7">
            <h2 className="text-xl font-semibold tracking-[-0.015em] text-[#1A1916]">
              Masuk petugas
            </h2>
            <p className="mt-1 text-sm text-[#6E695E]">
              Gunakan akun Admin Dinas atau Pengelola Kios resmi.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-lg border border-[#B91C1C]/20 bg-[#FDF2F2] p-3.5 text-sm text-[#991B1B]"
            >
              <AlertCircle
                className="h-4 w-4 shrink-0 text-[#B91C1C] mt-0.5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-medium text-[#1A1916] mb-1.5"
              >
                Email
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E695E]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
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
                  className="h-12 w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] pl-10 pr-4 text-sm text-[#1A1916] placeholder:text-[#8A8478] focus:border-[#166534] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-medium text-[#1A1916] mb-1.5"
              >
                Kata sandi
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E695E]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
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
                  className="h-12 w-full rounded-lg border border-[#D6D1C6] bg-[#FBFBF9] pl-10 pr-12 text-sm text-[#1A1916] placeholder:text-[#8A8478] focus:border-[#166534] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="btn-press absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-md text-[#6E695E] hover:bg-[#EFECE4] hover:text-[#1A1916] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-press mt-2 flex h-12 w-full items-center justify-center rounded-lg bg-[#166534] px-4 text-sm font-medium text-white hover:bg-[#14532D] disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Memverifikasi..." : "Masuk"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
