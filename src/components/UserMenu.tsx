"use client";

import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { User, LogOut, ChevronDown, Shield } from "lucide-react";

interface UserMenuProps {
    onSignInClick: () => void;
}

export function UserMenu({ onSignInClick }: UserMenuProps) {
    const { user, isAuthenticated, isLoading, signOut } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleSignOut = async () => {
        await signOut();
        setIsOpen(false);
    };

    if (isLoading) {
        return (
            <div className="w-full h-12 rounded-xl bg-slate-50 animate-pulse dark:bg-slate-900" />
        );
    }

    if (!isAuthenticated) {
        return (
            <button
                onClick={onSignInClick}
                className="w-full flex items-center justify-center gap-2 group p-2 rounded-xl hover:bg-slate-50 transition-all dark:hover:bg-slate-900"
            >
                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 dark:bg-slate-800">
                    <User className="w-4 h-4" />
                </div>
                <div className="flex flex-col items-start">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">Account</span>
                    <span className="text-[10px] font-medium text-slate-400">Sign in to sync</span>
                </div>
            </button>
        );
    }

    const email = user?.email || "user@example.com";
    const initials = email.charAt(0).toUpperCase();

    return (
        <div className="relative w-full" ref={menuRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    "w-full flex items-center gap-3 p-2 rounded-xl transition-all group",
                    isOpen ? "bg-slate-50 dark:bg-slate-900" : "hover:bg-slate-50 dark:hover:bg-slate-900"
                )}
                aria-label="User menu"
                aria-expanded={isOpen}
            >
                <div className="w-9 h-9 rounded-full bg-slate-900 flex items-center justify-center text-white text-xs font-bold shadow-soft dark:bg-white dark:text-slate-900">
                    {initials}
                </div>
                <div className="flex flex-col items-start flex-1 min-w-0">
                    <span className="text-xs font-bold text-slate-900 truncate w-full dark:text-white">{email.split('@')[0]}</span>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest truncate w-full">{email}</span>
                </div>
                <ChevronDown className={cn("w-3.5 h-3.5 text-slate-400 transition-transform", isOpen && "rotate-180")} />
            </button>

            {isOpen && (
                <div className="absolute bottom-full left-0 mb-2 w-full min-w-[200px] bg-white rounded-2xl border border-slate-200 shadow-dashboard p-2 animate-scale-in z-50 dark:bg-slate-950 dark:border-slate-800">
                    <div className="px-3 py-3 border-b border-slate-50 dark:border-slate-800">
                        <div className="flex items-center gap-2 mb-1">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                            <span className="text-[10px] font-bold text-slate-900 uppercase tracking-widest dark:text-white">Active session</span>
                        </div>
                        <p className="text-[11px] font-bold text-slate-400">Intelligence Pro Account</p>
                    </div>

                    <div className="p-1 mt-1 space-y-0.5">
                        <button
                            onClick={() => setIsOpen(false)}
                            className="w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-all dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-900"
                        >
                            <User className="w-3.5 h-3.5" />
                            Profile Details
                        </button>
                        <button
                            onClick={handleSignOut}
                            className="w-full flex items-center gap-3 px-3 py-2 text-xs font-bold text-rose-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all dark:hover:bg-rose-950/30"
                        >
                            <LogOut className="w-3.5 h-3.5" />
                            Sign out
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
