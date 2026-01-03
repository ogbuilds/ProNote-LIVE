"use client";

import { useEffect, useState } from "react";
import { InputSection } from "@/components/InputSection";
import { OutputSection } from "@/components/OutputSection";
import { TemplateManager } from "@/components/TemplateManager";
import { HistoryPanel } from "@/components/HistoryPanel";
import { SettingsPanel } from "@/components/SettingsPanel";
import { AuthModal } from "@/components/AuthModal";
import { UserMenu } from "@/components/UserMenu";
import { useRewrite } from "@/hooks/useRewrite";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { useAppStore } from "@/stores/app-store";
import { useDbSync } from "@/hooks/useDbSync";
import { useAuth } from "@/hooks/useAuth";
import { getModifierKey, countWords } from "@/lib/utils";
import {
    Search,
    LayoutDashboard,
    Clock,
    FileText,
    Settings as SettingsIcon,
    Bell,
    Share2,
    Download,
    Plus,
    Moon,
    Sun,
    HelpCircle,
    Command
} from "lucide-react";

export default function Home() {
    const { generate } = useRewrite();
    const {
        seedDefaultTemplates,
        toggleSettings,
        showHistory,
        toggleHistory,
        userProfile,
        setUserProfile,
        setHistory,
        setTemplates
    } = useAppStore();
    const { user, isAuthenticated } = useAuth();
    const { fetchHistory, fetchTemplates, fetchProfile } = useDbSync();
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [modKey, setModKey] = useState<string | null>(null);
    const [isDarkMode, setIsDarkMode] = useState(false);

    // Initialize keyboard shortcuts
    useKeyboardShortcuts({ onGenerate: generate });

    // Sync data when authenticated
    useEffect(() => {
        if (isAuthenticated) {
            const syncData = async () => {
                const [history, templates, profile] = await Promise.all([
                    fetchHistory(),
                    fetchTemplates(),
                    fetchProfile()
                ]);
                setHistory(history);
                setTemplates(templates);
                if (profile) {
                    setUserProfile(profile);
                }
            };
            syncData();
        }
    }, [isAuthenticated, fetchHistory, fetchTemplates, fetchProfile, setHistory, setTemplates, setUserProfile]);

    useEffect(() => {
        seedDefaultTemplates();
        setModKey(getModifierKey());
    }, [seedDefaultTemplates]);

    const toggleDarkMode = () => {
        setIsDarkMode(!isDarkMode);
        document.documentElement.classList.toggle("dark");
    };

    return (
        <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
            {/* Sidebar */}
            <aside className="w-64 border-r border-slate-200 bg-white sticky top-0 h-screen flex flex-col dark:bg-slate-950 dark:border-slate-800 hidden lg:flex">
                {/* Brand */}
                <div className="p-6 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-white dark:bg-white dark:text-slate-900">
                        <FileText className="w-5 h-5" />
                    </div>
                    <span className="font-bold text-lg tracking-tight">ProNote</span>
                </div>

                {/* Sidebar Search */}
                <div className="px-6 mb-6">
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-hover:text-slate-600 transition-colors" />
                        <input
                            type="text"
                            placeholder="Search anything"
                            className="w-full bg-slate-100 border-none rounded-xl pl-10 pr-4 py-2 text-xs font-medium focus:ring-2 focus:ring-slate-200 transition-all dark:bg-slate-900"
                        />
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-0.5 text-[10px] font-bold text-slate-400 bg-white px-1 shadow-sm rounded dark:bg-slate-800">
                            <span>{modKey === "Cmd" ? "⌘" : "Ctrl"}</span>
                            <span>K</span>
                        </div>
                    </div>
                </div>

                {/* Menu */}
                <nav className="flex-1 px-4 space-y-1 overflow-y-auto scrollbar-hide">
                    <div className="px-2 mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Menu</div>

                    <button className="w-full sidebar-item sidebar-item-active">
                        <LayoutDashboard className="w-4 h-4" />
                        <span>Editor Home</span>
                    </button>

                    <button
                        onClick={toggleHistory}
                        className={`w-full sidebar-item ${showHistory ? 'sidebar-item-active' : 'sidebar-item-inactive'}`}
                    >
                        <Clock className="w-4 h-4" />
                        <span>Recent Rewrites</span>
                        <div className="ml-auto bg-rose-500 text-white text-[10px] px-1.5 rounded-full">12</div>
                    </button>

                    <button className="w-full sidebar-item sidebar-item-inactive">
                        <FileText className="w-4 h-4" />
                        <span>Templates</span>
                    </button>

                    <button onClick={toggleSettings} className="w-full sidebar-item sidebar-item-inactive">
                        <SettingsIcon className="w-4 h-4" />
                        <span>Intelligence</span>
                    </button>
                </nav>

                {/* Bottom Actions */}
                <div className="p-4 mt-auto border-t border-slate-100 space-y-1 dark:border-slate-800">
                    <button
                        onClick={toggleDarkMode}
                        className="w-full flex items-center justify-between px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
                    >
                        <div className="flex items-center gap-2">
                            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                            <span>{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
                        </div>
                        <div className={`w-8 h-4 rounded-full relative transition-colors ${isDarkMode ? 'bg-slate-700' : 'bg-slate-200'}`}>
                            <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white shadow-sm transition-all ${isDarkMode ? 'left-4.5' : 'left-0.5'}`} />
                        </div>
                    </button>

                    <button className="w-full flex items-center gap-3 px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors">
                        <HelpCircle className="w-4 h-4" />
                        <span>Help Center</span>
                    </button>

                    <button className="w-full flex items-center gap-3 px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors">
                        <SettingsIcon className="w-4 h-4" />
                        <span>Settings</span>
                    </button>
                </div>

                {/* User Profile */}
                <div className="p-4 border-t border-slate-100 dark:border-slate-800">
                    <UserMenu onSignInClick={() => setShowAuthModal(true)} />
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col h-screen overflow-y-auto">
                {/* Top Header */}
                <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-20 dark:bg-slate-950 dark:border-slate-800">
                    <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Intelligence Engine</p>
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                        </div>
                        <h2 className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                            Welcome back, {userProfile.role || "Professional"}
                            {userProfile.industry && userProfile.industry !== "General" && (
                                <span className="text-slate-400 font-medium ml-1.5">in {userProfile.industry}</span>
                            )}
                        </h2>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="relative group hidden md:block">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-slate-900 transition-colors" />
                            <input
                                type="text"
                                placeholder="Find Something"
                                className="bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-12 py-1.5 text-xs font-bold focus:ring-2 focus:ring-slate-100 transition-all dark:bg-slate-900 dark:border-slate-800"
                            />
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-0.5 text-[9px] font-bold text-slate-400">
                                <span>{modKey === "Cmd" ? "⌘" : "Ctrl"}</span>
                                <span>K</span>
                            </div>
                        </div>

                        <button className="btn-secondary-dashboard h-9 px-4 flex items-center gap-2">
                            <LayoutDashboard className="w-3.5 h-3.5" />
                            <span>Manage</span>
                        </button>

                        <button className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-50 border border-slate-200 text-slate-500 hover:text-slate-900 transition-all relative dark:bg-slate-900 dark:border-slate-800">
                            <Bell className="w-4 h-4" />
                            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500 border-2 border-white dark:border-slate-900" />
                        </button>

                        <button className="btn-secondary-dashboard h-9 px-4 flex items-center gap-2">
                            <Share2 className="w-3.5 h-3.5" />
                            <span>Share</span>
                        </button>
                    </div>
                </header>

                <div className="p-8 max-w-7xl mx-auto w-full space-y-8 animate-fade-in">
                    {/* Hero Actions Bar */}
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight">Smart Editor</h1>
                            <p className="text-sm text-slate-500 font-medium flex items-center gap-2">
                                <Clock className="w-3.5 h-3.5" />
                                Last update a minute ago
                            </p>
                        </div>
                        <div className="flex items-center gap-3">
                            <button className="btn-secondary-dashboard flex items-center gap-2">
                                <Download className="w-4 h-4" />
                                <span>Export History</span>
                            </button>
                            <button onClick={seedDefaultTemplates} className="btn-primary-dashboard flex items-center gap-2">
                                <Plus className="w-4 h-4" />
                                <span>Load Templates</span>
                            </button>
                        </div>
                    </div>

                    {/* Content Grid */}
                    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
                        {/* Editor Section */}
                        <div className="xl:col-span-12">
                            <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden dark:bg-slate-950 dark:border-slate-800">
                                {/* Toolbar Placeholder */}
                                <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-4 dark:border-slate-800 overflow-x-auto scrollbar-hide">
                                    <TemplateManager />
                                </div>
                                <div className="p-8">
                                    <InputSection />
                                </div>
                            </div>
                        </div>

                        {/* Output Section */}
                        <div className="xl:col-span-12">
                            <OutputSection />
                        </div>
                    </div>
                </div>

                {/* Footer Component Placeholder */}
                <footer className="mt-auto p-8 border-t border-slate-200 bg-white dark:bg-slate-950 dark:border-slate-800">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-400 font-medium">
                        <p>ProNote © 2026 • Professional Intelligence Redefined</p>
                        <div className="flex gap-6">
                            <a href="#" className="hover:text-slate-900 transition-colors">Privacy Policy</a>
                            <a href="#" className="hover:text-slate-900 transition-colors">Terms of Service</a>
                            <a href="#" className="hover:text-slate-900 transition-colors">Documentation</a>
                        </div>
                    </div>
                </footer>
            </main>

            {/* Overlays */}
            <HistoryPanel />
            <SettingsPanel />
            <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
        </div>
    );
}
