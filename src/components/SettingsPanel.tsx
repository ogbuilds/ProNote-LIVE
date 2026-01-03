"use client";

import React from "react";
import { useAppStore } from "@/stores/app-store";
import { useDbSync } from "@/hooks/useDbSync";
import { X, Shield, Briefcase, Target, Type } from "lucide-react";

export function SettingsPanel() {
    const { userProfile, setUserProfile, showSettings, toggleSettings } = useAppStore();
    const { updateProfile } = useDbSync();

    if (!showSettings) return null;

    const handleSave = async () => {
        await updateProfile(userProfile);
        toggleSettings();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-fade-in"
                onClick={toggleSettings}
            />
            <div className="w-full max-w-lg relative animate-scale-in">
                <div className="bg-white rounded-2xl shadow-dashboard border border-slate-200 overflow-hidden dark:bg-slate-950 dark:border-slate-800">
                    <div className="px-8 py-5 border-b border-slate-100 flex items-center justify-between dark:border-slate-800">
                        <div>
                            <h2 className="text-base font-bold text-slate-900 tracking-tight dark:text-white">Professional Intelligence</h2>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Configure your AI communication context</p>
                        </div>
                        <button onClick={toggleSettings} className="text-slate-400 hover:text-slate-900 transition-colors">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="p-8 space-y-8">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <Shield className="w-3 h-3" />
                                    Your Role
                                </label>
                                <input
                                    type="text"
                                    value={userProfile.role}
                                    onChange={(e) => setUserProfile({ role: e.target.value })}
                                    placeholder="e.g., Creative Director"
                                    className="input-dashboard w-full h-11"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <Briefcase className="w-3 h-3" />
                                    Industry
                                </label>
                                <input
                                    type="text"
                                    value={userProfile.industry}
                                    onChange={(e) => setUserProfile({ industry: e.target.value })}
                                    placeholder="e.g., SaaS / Design"
                                    className="input-dashboard w-full h-11"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <Target className="w-3 h-3" />
                                Primary Goals
                            </label>
                            <textarea
                                value={userProfile.defaultGoals}
                                onChange={(e) => setUserProfile({ defaultGoals: e.target.value })}
                                placeholder="What do you usually aim to achieve with your messages?"
                                className="input-dashboard w-full min-h-[100px] py-3 leading-relaxed"
                            />
                            <p className="text-[10px] text-slate-400 font-medium">This helps the AI tailor 'Ready-to-Send' messages to your specific needs.</p>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <Type className="w-3 h-3" />
                                Custom Signature
                            </label>
                            <input
                                type="text"
                                value={userProfile.signature}
                                onChange={(e) => setUserProfile({ signature: e.target.value })}
                                placeholder="How should AI sign off your messages?"
                                className="input-dashboard w-full h-11"
                            />
                        </div>
                    </div>

                    <div className="px-8 py-5 bg-slate-50 border-t border-slate-100 flex justify-end gap-3 dark:bg-slate-900/50 dark:border-slate-800">
                        <button onClick={toggleSettings} className="px-6 py-2.5 text-xs font-bold text-slate-500 hover:text-slate-900 uppercase tracking-widest transition-colors">
                            Dismiss
                        </button>
                        <button
                            onClick={handleSave}
                            className="btn-primary-dashboard px-8 py-2.5 text-[11px] uppercase tracking-wider h-11"
                        >
                            Sync Intelligence
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
