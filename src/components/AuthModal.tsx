"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { Mail, Sparkles, X, ArrowRight } from "lucide-react";

interface AuthModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
    const [email, setEmail] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
    const { signInWithEmail } = useAuth();

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email.trim()) return;

        setIsSubmitting(true);
        setMessage(null);

        const { error } = await signInWithEmail(email.trim());

        if (error) {
            setMessage({ type: "error", text: error.message });
        } else {
            setMessage({
                type: "success",
                text: "Check your email! We've sent a secure magic link.",
            });
            setEmail("");
        }

        setIsSubmitting(false);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-fade-in"
                onClick={onClose}
            />
            <div className="w-full max-w-md relative animate-scale-in">
                <div className="bg-white rounded-[2.5rem] shadow-dashboard border border-slate-200 overflow-hidden dark:bg-slate-950 dark:border-slate-800">
                    <div className="p-10 sm:p-12 text-center relative overflow-hidden">
                        {/* Decorative Background */}
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-slate-50 rounded-full blur-3xl -z-10 dark:bg-slate-900/50" />

                        <div className="w-16 h-16 bg-slate-900 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-dashboard dark:bg-white">
                            <Sparkles className="w-8 h-8 text-white dark:text-slate-900" />
                        </div>

                        <h2 className="text-2xl font-bold text-slate-900 tracking-tight mb-3 dark:text-white">
                            Welcome to ProNote
                        </h2>
                        <p className="text-sm text-slate-500 font-medium leading-relaxed max-w-[240px] mx-auto">
                            Transform your messy thoughts into professional assets in seconds.
                        </p>
                    </div>

                    <div className="px-10 pb-12">
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <label htmlFor="auth-email" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">
                                    Professional Email
                                </label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <input
                                        id="auth-email"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="alex@company.com"
                                        className="input-dashboard w-full h-14 pl-12"
                                        autoFocus
                                        required
                                    />
                                </div>
                            </div>

                            {message && (
                                <div
                                    role="alert"
                                    className={cn(
                                        "p-4 rounded-2xl text-xs font-bold animate-shake border",
                                        message.type === "success"
                                            ? "bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900/50"
                                            : "bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-900/50"
                                    )}
                                >
                                    {message.text}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={isSubmitting || !email.trim()}
                                className="btn-primary-dashboard w-full h-14 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-3 transition-all active:scale-[0.98]"
                            >
                                {isSubmitting ? (
                                    <span className="flex items-center gap-3">
                                        <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin dark:border-slate-900/20 dark:border-t-slate-900" />
                                        <span>Authenticating...</span>
                                    </span>
                                ) : (
                                    <span className="flex items-center gap-3">
                                        Deliver Magic Link
                                        <ArrowRight className="w-4 h-4" />
                                    </span>
                                )}
                            </button>
                        </form>

                        <div className="mt-8 pt-8 border-t border-slate-50 text-center dark:border-slate-800">
                            <button
                                onClick={onClose}
                                className="text-xs font-bold text-slate-400 hover:text-slate-900 uppercase tracking-widest transition-all"
                            >
                                Continue Guest Session
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
