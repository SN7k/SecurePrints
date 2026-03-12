"use client";

import { useState, useEffect, useRef, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  Trash2,
  ChevronRight,
  ArrowRight,
  ArrowUpRight,
  X,
  EyeOff,
  FileSearch,
  Laptop,
  UserCheck,
  ShieldAlert,
  AlertCircle,
  Printer,
  ShieldCheck,
  SmartphoneNfc,
  Link as LinkIcon,
  Moon,
  Sun,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/components/theme/ThemeProvider";

// ── Scroll Reveal ─────────────────────────────────────────────────────────
function Reveal({
  children,
  delay = 0,
  className = "",
  direction = "up",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  direction?: "up" | "left" | "right" | "down";
}) {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -80px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenStyle: React.CSSProperties = (() => {
    if (visible) return {};
    const base: React.CSSProperties = { opacity: 0, filter: "blur(4px)" };
    if (direction === "up") return { ...base, transform: "translateY(30px)" };
    if (direction === "left") return { ...base, transform: "translateX(-30px)" };
    if (direction === "right") return { ...base, transform: "translateX(30px)" };
    return { ...base, transform: "translateY(-30px)" };
  })();

  return (
    <div
      ref={ref}
      className={className}
      style={{
        transition:
          "opacity 0.7s cubic-bezier(0.16,1,0.3,1), transform 0.7s cubic-bezier(0.16,1,0.3,1), filter 0.7s cubic-bezier(0.16,1,0.3,1)",
        transitionDelay: `${delay}ms`,
        ...(visible
          ? { opacity: 1, transform: "translate(0,0)", filter: "blur(0)" }
          : hiddenStyle),
      }}
    >
      {children}
    </div>
  );
}

// ── Sub-components ──────────────────────────────────────────────────────────
function ProtectionCard({
  icon, title, desc, isDark, delay,
}: {
  icon: ReactNode; title: string; desc: string; isDark: boolean; delay: number;
}) {
  return (
    <Reveal delay={delay}>
      <div
        className={`group p-8 rounded-[40px] border border-transparent transition-all duration-500 hover:-translate-y-3 hover:shadow-2xl hover:border-blue-500/20 ${
          isDark ? "bg-[#111] hover:bg-[#0A0A0A]" : "bg-[#F5F5F7] hover:bg-white"
        }`}
      >
        <div className="w-12 h-12 bg-blue-600/10 rounded-2xl flex items-center justify-center mb-5 transition-transform duration-500 group-hover:scale-110 group-hover:bg-blue-600/20">
          {icon}
        </div>
        <h4
          className="text-xl font-bold mb-3 group-hover:text-blue-500 transition-colors"
          style={{ letterSpacing: "-0.04em" }}
        >
          {title}
        </h4>
        <p className="text-base leading-relaxed opacity-70 group-hover:opacity-100">{desc}</p>
      </div>
    </Reveal>
  );
}

function TargetCard({
  icon, title, desc, isDark,
}: {
  icon: ReactNode; title: string; desc: string; isDark: boolean;
}) {
  return (
    <div
      className={`p-10 rounded-[44px] border transition-all duration-500 hover:scale-[1.02] flex flex-col items-center text-center ${
        isDark ? "bg-[#111] border-white/5" : "bg-white border-black/5 shadow-sm"
      }`}
    >
      <div
        className={`w-16 h-16 rounded-[22px] flex items-center justify-center mb-10 ${
          isDark ? "bg-white/5" : "bg-[#F5F5F7]"
        }`}
      >
        {icon}
      </div>
      <h3 className="text-2xl font-extrabold mb-4" style={{ letterSpacing: "-0.05em" }}>
        {title}
      </h3>
      <p className="text-base font-medium leading-relaxed opacity-60">{desc}</p>
    </div>
  );
}

function StepRow({
  num, title, desc, isDark,
}: {
  num: string; title: string; desc: string; isDark: boolean;
}) {
  return (
    <div
      className={`p-10 rounded-[44px] border flex flex-col md:flex-row md:items-center gap-10 transition-all duration-500 hover:translate-x-2 ${
        isDark
          ? "bg-[#111] border-white/5 hover:bg-[#151515]"
          : "bg-white border-black/5 shadow-sm"
      }`}
    >
      <span
        className="text-6xl font-black flex-shrink-0"
        style={{
          letterSpacing: "-0.05em",
          color: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)",
        }}
      >
        {num}
      </span>
      <div className="flex-1">
        <h4
          className="text-2xl font-bold uppercase italic mb-1"
          style={{ letterSpacing: "-0.02em" }}
        >
          {title}
        </h4>
        <p className="text-base font-medium opacity-50">{desc}</p>
      </div>
      <ChevronRight className="hidden md:block w-7 h-7 opacity-20 flex-shrink-0" />
    </div>
  );
}

// ── Landing Page ────────────────────────────────────────────────────────────
export default function LandingPage() {
  const { user, isLoading, isAnonymous, signInWithGoogle } = useAuth();
  const { isDark, toggle } = useTheme();
  const router = useRouter();
  const [scrollY, setScrollY] = useState(0);

  // Auth-based redirect: real sessions go to dashboard, guests see landing page
  useEffect(() => {
    if (!isLoading && user && !isAnonymous) {
      router.replace("/dashboard");
    }
  }, [isLoading, user, isAnonymous, router]);

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleGetStarted = () => {
    router.push("/dashboard");
  };

  const heroScale = Math.max(1 - scrollY / 4000, 0.95);
  const heroOpacity = Math.max(1 - scrollY / 800, 0);

  if (isLoading || (!isAnonymous && user)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen font-sans antialiased overflow-x-hidden transition-colors duration-500 ${
        isDark ? "bg-black text-white" : "bg-[#FBFBFD] text-[#1D1D1F]"
      }`}
    >
      {/* ── NAVBAR ── */}
      <nav
        className="fixed top-0 left-0 right-0 h-16 z-[210] flex justify-between items-center px-6 md:px-12"
      >
        <div className="flex items-center gap-3">
          <img
            src="https://res.cloudinary.com/dlpskz98w/image/upload/v1773138794/newlogobg_a8hups.png"
            alt="SecurePrints"
            className="w-10 h-10 rounded-[12px] object-cover shadow-lg"
          />
          <span
            className="text-[20px] font-extrabold"
            style={{ letterSpacing: "-0.05em" }}
          >
            SecurePrints
          </span>
        </div>
      </nav>

      <main className="flex flex-col items-center w-full">
        {/* ── HERO ── */}
        <header
          className="relative z-10 pt-32 md:pt-48 pb-32 px-6 w-full flex flex-col items-center justify-center min-h-[90vh] text-center"
          style={{
            transform: `scale(${heroScale}) translateY(${scrollY * 0.2}px)`,
            opacity: heroOpacity,
            willChange: "transform, opacity",
          }}
        >
          <div className="max-w-6xl mx-auto space-y-10 md:space-y-14">
            <Reveal delay={100}>
              <div
                className={`inline-flex items-center gap-2.5 px-6 py-2 rounded-full text-[13px] font-bold uppercase border ${
                  isDark
                    ? "bg-blue-600/10 text-blue-400 border-blue-500/20"
                    : "bg-blue-50 text-blue-600 border-blue-100"
                }`}
                style={{ letterSpacing: "0.05em" }}
              >
                <Printer className="w-4 h-4" /> Safer Printing at Cyber Cafes
              </div>
            </Reveal>

            <Reveal delay={200}>
              <h1
                className={`text-5xl sm:text-7xl md:text-[90px] lg:text-[110px] font-extrabold leading-[0.9] ${
                  isDark
                    ? "bg-gradient-to-b from-white to-white/40 bg-clip-text text-transparent"
                    : "text-[#1D1D1F]"
                }`}
                style={{ letterSpacing: "-0.05em" }}
              >
                Print Documents <br className="hidden md:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 via-indigo-400 to-purple-500">
                  Without Sending Files.
                </span>
              </h1>
            </Reveal>

            <Reveal delay={300}>
              <p
                className={`text-xl md:text-3xl font-medium max-w-4xl mx-auto leading-tight opacity-80`}
                style={{ letterSpacing: "-0.02em" }}
              >
                Generate a temporary print link for any shop. No WhatsApp, no Email, and{" "}
                <strong>no files left behind</strong> on public computers.
              </p>
            </Reveal>

            <Reveal delay={400}>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-5 pt-4">
                <button
                  onClick={handleGetStarted}
                  className="group w-full sm:w-auto h-20 px-14 bg-blue-600 text-white rounded-full font-bold text-[20px] flex items-center justify-center gap-3 shadow-[0_20px_50px_rgba(37,99,235,0.3)] hover:scale-[1.03] active:scale-[0.98] transition-all duration-500"
                  style={{ letterSpacing: "-0.02em" }}
                >
                  Upload Documents{" "}
                  <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={handleGetStarted}
                  className={`w-full sm:w-auto h-20 px-14 rounded-full font-bold text-[20px] transition-all duration-500 border ${
                    isDark
                      ? "bg-white/5 hover:bg-white/10 text-white border-white/10"
                      : "bg-black/5 hover:bg-black/10 text-[#1D1D1F] border-black/5"
                  }`}
                  style={{ letterSpacing: "-0.02em" }}
                >
                  View History
                </button>
              </div>
            </Reveal>
          </div>
        </header>

        {/* ── HOW IT PROTECTS YOU ── */}
        <section
          className={`w-full py-32 md:py-52 px-6 relative z-20 transition-colors ${
            isDark ? "bg-black" : "bg-white"
          }`}
        >
          <div className="max-w-6xl mx-auto space-y-20">
            <div className="text-center space-y-6">
              <Reveal>
                <h2
                  className="text-4xl md:text-6xl font-extrabold"
                  style={{ letterSpacing: "-0.04em" }}
                >
                  How it Protects You
                </h2>
              </Reveal>
              <Reveal delay={100}>
                <p
                  className="text-xl md:text-2xl leading-relaxed font-medium max-w-3xl mx-auto opacity-80"
                  style={{ letterSpacing: "-0.02em" }}
                >
                  SecurePrints lets you print documents at cyber cafes without actually handing over your
                  files. Instead of a direct transfer, you share a{" "}
                  <strong>temporary preview link</strong>.
                </p>
              </Reveal>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <ProtectionCard
                delay={200}
                icon={<LinkIcon className="w-6 h-6 text-blue-500" />}
                title="Secure Link"
                desc="Generate a unique link for the print shop. No more sharing sensitive files on WhatsApp or public Emails."
                isDark={isDark}
              />
              <ProtectionCard
                delay={300}
                icon={<EyeOff className="w-6 h-6 text-indigo-500" />}
                title="No Downloads"
                desc="The shop previews and prints from the browser. Our system blocks them from downloading your raw files."
                isDark={isDark}
              />
              <ProtectionCard
                delay={400}
                icon={<Trash2 className="w-6 h-6 text-red-500" />}
                title="Auto-Delete"
                desc="Once the session is printed or the timer runs out, the link expires and the file is permanently deleted."
                isDark={isDark}
              />
            </div>
          </div>
        </section>

        {/* ── THE PROBLEM ── */}
        <section
          className={`w-full py-32 md:py-52 px-6 relative z-20 transition-colors ${
            isDark ? "bg-[#0A0A0A]" : "bg-[#F5F5F7]"
          }`}
        >
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div className="space-y-10">
              <Reveal direction="left">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-[20px] bg-red-500/10 mb-4">
                  <ShieldAlert className="w-7 h-7 text-red-500" />
                </div>
                <h2
                  className={`text-4xl md:text-6xl font-extrabold leading-[1]`}
                  style={{ letterSpacing: "-0.04em" }}
                >
                  Stop leaving <br /> personal files on <br />{" "}
                  <span className="text-red-500">public computers.</span>
                </h2>
              </Reveal>
              <Reveal delay={150} direction="left">
                <p
                  className="text-xl md:text-2xl leading-snug font-medium opacity-70"
                  style={{ letterSpacing: "-0.02em" }}
                >
                  When you print at a cyber cafe, your files usually stay saved in their
                  &quot;Downloads&quot; folder forever. This means the next person can see your:
                </p>
              </Reveal>
              <div className="space-y-6 pt-4">
                {[
                  { delay: 200, text: "Resumes & Job Applications" },
                  { delay: 250, text: "ID Cards & Birth Certificates" },
                  { delay: 300, text: "Bank Statements & Tax Records" },
                ].map(({ delay, text }) => (
                  <Reveal key={text} delay={delay}>
                    <div className="flex items-center gap-5">
                      <div className="w-7 h-7 rounded-full bg-red-500/10 flex items-center justify-center shrink-0">
                        <X className="w-4 h-4 text-red-500" strokeWidth={3} />
                      </div>
                      <span
                        className="text-[19px] font-bold uppercase italic opacity-80"
                        style={{ letterSpacing: "-0.02em" }}
                      >
                        {text}
                      </span>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>

            {/* Comparison widget */}
            <Reveal delay={300} direction="right">
              <div
                className={`relative rounded-[56px] border shadow-2xl flex flex-col overflow-hidden aspect-[5/4] ${
                  isDark ? "bg-[#111] border-white/5" : "bg-white border-black/5"
                }`}
              >
                <div
                  className={`p-8 border-b flex items-center justify-between ${
                    isDark ? "bg-white/5 border-white/5" : "bg-[#F5F5F7] border-black/5"
                  }`}
                >
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <div className="w-3 h-3 rounded-full bg-amber-500" />
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                  </div>
                  <div className="text-[10px] font-black uppercase tracking-widest opacity-40">
                    Shop Computer
                  </div>
                </div>
                <div className="flex-1 p-10 flex flex-col gap-8 justify-center">
                  <div
                    className={`p-6 rounded-[28px] flex items-center gap-5 border ${
                      isDark
                        ? "bg-black/50 border-white/5 opacity-40"
                        : "bg-white border-black/5 shadow-sm"
                    }`}
                  >
                    <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center shrink-0">
                      <AlertCircle className="w-6 h-6 text-red-500" />
                    </div>
                    <div>
                      <p className="font-bold text-[16px]">C:\Downloads\Passport.pdf</p>
                      <p className="text-[12px] text-red-500/60 font-bold uppercase tracking-widest italic">
                        Permanently Stored
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-center opacity-20">
                    <ArrowRight className="rotate-90 w-6 h-6" />
                  </div>

                  <div
                    className={`p-8 rounded-[32px] flex items-center gap-5 border relative overflow-hidden hover:scale-[1.03] transition-transform duration-500 ${
                      isDark
                        ? "bg-blue-600/10 border-blue-500/40 shadow-[0_0_40px_rgba(37,99,235,0.1)]"
                        : "bg-blue-50 border-blue-200"
                    }`}
                  >
                    <div className="w-14 h-14 rounded-full bg-blue-600 flex items-center justify-center shadow-lg shrink-0">
                      <ShieldCheck className="w-7 h-7 text-white" />
                    </div>
                    <div>
                      <p
                        className={`font-bold text-[19px] ${
                          isDark ? "text-blue-300" : "text-blue-700"
                        }`}
                        style={{ letterSpacing: "-0.02em" }}
                      >
                        SecurePrints Bridge
                      </p>
                      <p
                        className={`text-[12px] font-black uppercase tracking-widest ${
                          isDark ? "text-blue-400/70" : "text-blue-600/70"
                        }`}
                      >
                        Wiped After Session
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── 5 STEPS ── */}
        <section
          className={`w-full py-32 md:py-52 px-6 relative z-20 border-t transition-colors ${
            isDark ? "bg-black border-white/5" : "bg-white border-black/5"
          }`}
        >
          <div className="max-w-6xl mx-auto">
            <Reveal className="mb-24 text-center space-y-4">
              <h2
                className="text-5xl md:text-7xl font-extrabold"
                style={{ letterSpacing: "-0.05em" }}
              >
                5 Steps to Safe Printing
              </h2>
              <p
                className="text-xl font-medium opacity-60"
                style={{ letterSpacing: "-0.02em" }}
              >
                Simple for you, secure for your documents.
              </p>
            </Reveal>
            <div className="grid grid-cols-1 gap-4">
              {[
                { num: "01", title: "Upload Your Documents", desc: "Select PDF, Word, or image files from your phone or laptop.", delay: 0 },
                { num: "02", title: "Create Secure Link", desc: "Choose your copies and generate a temporary secure print link.", delay: 100 },
                { num: "03", title: "Share the Link", desc: "Send the link to the shop terminal or let them scan your QR code.", delay: 200 },
                { num: "04", title: "Print Without Downloading", desc: "The shop owner previews and prints directly. No saving allowed.", delay: 300 },
                { num: "05", title: "Automatic Deletion", desc: "Data is instantly erased from the system the moment you leave.", delay: 400 },
              ].map(({ num, title, desc, delay }) => (
                <Reveal key={num} delay={delay}>
                  <StepRow num={num} title={title} desc={desc} isDark={isDark} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── WHO IS IT FOR ── */}
        <section
          className={`w-full py-32 md:py-52 px-6 relative z-20 transition-colors ${
            isDark ? "bg-[#0A0A0A]" : "bg-[#F5F5F7]"
          }`}
        >
          <div className="max-w-7xl mx-auto space-y-24">
            <Reveal className="text-center space-y-4">
              <h2
                className="text-4xl md:text-6xl font-extrabold"
                style={{ letterSpacing: "-0.04em" }}
              >
                Who is it for?
              </h2>
              <p
                className="text-xl font-medium opacity-60"
                style={{ letterSpacing: "-0.02em" }}
              >
                Essential for public printing locations.
              </p>
            </Reveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <Reveal delay={0}>
                <TargetCard
                  title="Students"
                  desc="Print assignments and admit cards safely at any library or cafe."
                  icon={<SmartphoneNfc className="w-8 h-8 text-blue-500" />}
                  isDark={isDark}
                />
              </Reveal>
              <Reveal delay={100}>
                <TargetCard
                  title="Job Seekers"
                  desc="Send resumes to printers without leaving a copy for the next user."
                  icon={<FileSearch className="w-8 h-8 text-indigo-500" />}
                  isDark={isDark}
                />
              </Reveal>
              <Reveal delay={200}>
                <TargetCard
                  title="Professionals"
                  desc="Print confidential contracts while traveling without data leakage."
                  icon={<Laptop className="w-8 h-8 text-purple-500" />}
                  isDark={isDark}
                />
              </Reveal>
              <Reveal delay={300}>
                <TargetCard
                  title="General Users"
                  desc="Print any personal ID or form without worrying about privacy."
                  icon={<UserCheck className="w-8 h-8 text-green-500" />}
                  isDark={isDark}
                />
              </Reveal>
            </div>
          </div>
        </section>

        {/* ── FINAL CTA ── */}
        <section
          className={`w-full py-40 px-6 relative z-20 ${isDark ? "bg-black" : "bg-white"}`}
        >
          <Reveal className="max-w-4xl mx-auto text-center space-y-12">
            <h2
              className={`text-6xl md:text-[100px] font-extrabold leading-none ${
                isDark
                  ? "bg-gradient-to-b from-white to-white/60 bg-clip-text text-transparent"
                  : "text-[#1D1D1F]"
              }`}
              style={{ letterSpacing: "-0.05em" }}
            >
              Start Printing <br /> Safely.
            </h2>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <button
                onClick={handleGetStarted}
                className="w-full sm:w-auto h-20 px-16 bg-blue-600 text-white rounded-full font-bold text-[20px] flex items-center justify-center gap-3 shadow-[0_15px_40px_-10px_rgba(37,99,235,0.6)] hover:scale-105 active:scale-[0.98] transition-all duration-500"
                style={{ letterSpacing: "-0.02em" }}
              >
                Upload Documents <ArrowUpRight className="w-6 h-6" />
              </button>
            </div>
          </Reveal>
        </section>

        {/* ── SEO NARRATIVE ── */}
        <section
          className={`py-32 px-6 border-t relative z-20 transition-colors ${
            isDark ? "bg-[#050505] border-white/5" : "bg-gray-100 border-black/5"
          }`}
        >
          <div className="max-w-5xl mx-auto text-center">
            <Reveal>
              <h4
                className="text-xl font-bold uppercase text-blue-500 mb-10"
                style={{ letterSpacing: "0.2em" }}
              >
                Document Privacy Platform
              </h4>
              <p className="text-[17px] leading-relaxed font-medium opacity-40 max-w-4xl mx-auto">
                SecurePrints is a secure document printing platform that lets you print documents at
                cyber cafes and print shops without sending the actual file. Instead of sharing
                documents through WhatsApp or email, you upload your file to SecurePrints and generate
                a temporary secure link. The print shop opens the link, previews the document, and
                prints it, but they <strong>cannot download or save the file</strong>. After printing
                or after a set time, the document automatically deletes, ensuring your sensitive
                information is not left on public computers.
              </p>
            </Reveal>
          </div>
        </section>
      </main>

      {/* ── FOOTER ── */}
      <footer
        className={`py-16 px-6 border-t relative z-20 transition-colors ${
          isDark ? "bg-black border-white/10" : "bg-white border-black/5"
        }`}
      >
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-12">
          <div className="flex items-center gap-3">
            <img
              src="https://res.cloudinary.com/dlpskz98w/image/upload/v1773138794/newlogobg_a8hups.png"
              alt="SecurePrints"
              className="w-7 h-7 rounded-lg object-cover"
            />
            <span
              className="text-[19px] font-extrabold"
              style={{ letterSpacing: "-0.04em" }}
            >
              SecurePrints
            </span>
          </div>
          <div className="flex flex-wrap justify-center gap-12">
            {["Privacy Policy", "Terms of Use", "Cyber Cafe Guide"].map((link) => (
              <a
                key={link}
                href="#"
                className="text-[13px] font-bold uppercase opacity-40 hover:opacity-100 hover:text-blue-500 transition-all"
                style={{ letterSpacing: "0.3em" }}
              >
                {link}
              </a>
            ))}
          </div>
          <p
            className="text-[13px] font-bold text-[#8E8E93] uppercase opacity-40"
            style={{ letterSpacing: "0.4em" }}
          >
            &copy; 2026 SecurePrints Inc.
          </p>
        </div>
      </footer>

      {/* ── Floating dark mode toggle ── */}
      <button
        onClick={toggle}
        className={`fixed bottom-6 right-6 z-[200] w-12 h-12 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 active:scale-90 ${
          isDark
            ? "bg-white/10 border border-white/20 text-white hover:bg-white/20"
            : "bg-black/5 border border-black/10 text-black/70 hover:bg-black/10"
        }`}
      >
        {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      </button>
    </div>
  );
}