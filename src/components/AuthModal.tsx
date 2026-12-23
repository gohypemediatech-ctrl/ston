"use client";

import { useState } from "react";
import { Lock, Mail, Phone, User, X } from "lucide-react";
import { toast } from "sonner";

export interface DemoUser {
  name: string;
  contact: string;
}

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onLoginSuccess: (user: DemoUser) => void;
}

export function AuthModal({ open, onClose, onLoginSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const displayName =
      mode === "signup" && name.trim()
        ? name.trim()
        : contact.split("@")[0] || "Buyer";

    onLoginSuccess({
      name: displayName,
      contact: contact.trim(),
    });

    toast.success(
      mode === "login" ? "Logged in successfully!" : "Account created!",
      {
        description: `Welcome, ${displayName}.`,
      }
    );
    setName("");
    setContact("");
    setPassword("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-md border border-neutral-200 bg-white p-6 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close login modal"
          className="absolute right-4 top-4 cursor-pointer border border-neutral-200 p-1.5 text-black hover:bg-neutral-100"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-500">
          STON ACCOUNT
        </p>
        <h2 className="mt-1 font-serif text-3xl font-medium text-black">
          {mode === "login" ? "Buyer Sign In" : "Create Buyer Account"}
        </h2>
        <p className="mt-1.5 text-xs text-neutral-600">
          Save your shortlisted marble lots and manage site enquiries.
        </p>

        {/* Mode Switch */}
        <div className="mt-6 grid grid-cols-2 border border-neutral-200 bg-[#F6F5F0] p-1">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`cursor-pointer py-2 text-[11px] font-semibold uppercase tracking-[0.16em] transition ${
              mode === "login"
                ? "bg-black text-white"
                : "text-neutral-600 hover:text-black"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode("signup")}
            className={`cursor-pointer py-2 text-[11px] font-semibold uppercase tracking-[0.16em] transition ${
              mode === "signup"
                ? "bg-black text-white"
                : "text-neutral-600 hover:text-black"
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === "signup" && (
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-neutral-700">
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full border border-neutral-300 bg-white py-2.5 pl-9 pr-3 text-xs text-black placeholder:text-neutral-400 focus:border-black focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-neutral-700">
              Email or Mobile Number
            </label>
            <div className="relative">
              {contact.match(/^\+?[0-9\s]+$/) ? (
                <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              ) : (
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              )}
              <input
                type="text"
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="name@example.com or +91 98..."
                className="w-full border border-neutral-300 bg-white py-2.5 pl-9 pr-3 text-xs text-black placeholder:text-neutral-400 focus:border-black focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-neutral-700">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="password"
                required
                minLength={4}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-neutral-300 bg-white py-2.5 pl-9 pr-3 text-xs text-black placeholder:text-neutral-400 focus:border-black focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full cursor-pointer bg-black py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-neutral-800"
          >
            {mode === "login" ? "Sign In" : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}
