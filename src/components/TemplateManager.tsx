"use client";

import { useState } from "react";
import { useAppStore } from "@/stores/app-store";
import { useDbSync } from "@/hooks/useDbSync";
import { cn } from "@/lib/utils";
import type { Template, Audience, Tone, Channel } from "@/types";
import { Save, FolderOpen, X, Tag } from "lucide-react";

interface SaveTemplateModalProps {
    isOpen: boolean;
    onClose: () => void;
}

function SaveTemplateModal({ isOpen, onClose }: SaveTemplateModalProps) {
    const { message, options } = useAppStore();
    const { saveTemplate } = useDbSync();
    const [title, setTitle] = useState("");
    const [tags, setTags] = useState("");

    if (!isOpen) return null;

    const handleSave = async () => {
        if (!title.trim()) return;

        await saveTemplate({
            title: title.trim(),
            tags: tags
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean),
            message,
            audience: options.audience,
            tone: options.tone,
            channel: options.channel,
        });

        setTitle("");
        setTags("");
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-fade-in" onClick={onClose} />
            <div className="w-full max-w-md relative animate-scale-in">
                <div className="bg-white rounded-2xl shadow-dashboard border border-slate-200 overflow-hidden dark:bg-slate-950 dark:border-slate-800">
                    <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between dark:border-slate-800">
                        <h2 className="text-sm font-bold text-slate-900 tracking-tight dark:text-white">Capture Intelligence Template</h2>
                        <button onClick={onClose} className="text-slate-400 hover:text-slate-900 transition-colors">
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="p-8 space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Template Title</label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="e.g., Weekly Sync Notes"
                                className="input-dashboard w-full"
                                autoFocus
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <Tag className="w-3 h-3" />
                                Keywords / Tags
                            </label>
                            <input
                                type="text"
                                value={tags}
                                onChange={(e) => setTags(e.target.value)}
                                placeholder="e.g., status, internal"
                                className="input-dashboard w-full"
                            />
                        </div>
                    </div>

                    <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3 dark:bg-slate-900/50 dark:border-slate-800">
                        <button onClick={onClose} className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-900 uppercase tracking-widest transition-colors">
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={!title.trim()}
                            className="btn-primary-dashboard px-5 py-2 text-[11px] uppercase tracking-wider h-10"
                        >
                            Save Template
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export function TemplateManager() {
    const { templates, loadTemplate, message } = useAppStore();
    const [showSaveModal, setShowSaveModal] = useState(false);
    const [selectedTemplate, setSelectedTemplate] = useState("");

    const handleTemplateChange = (templateId: string) => {
        setSelectedTemplate(templateId);
        if (templateId) {
            const template = templates.find((t) => t.id === templateId);
            if (template) {
                loadTemplate(template);
            }
        }
    };

    return (
        <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center w-full">
            {/* Template Selector */}
            <div className="flex-1 group">
                <div className="relative">
                    <FolderOpen className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 transition-colors pointer-events-none" />
                    <select
                        value={selectedTemplate}
                        onChange={(e) => handleTemplateChange(e.target.value)}
                        className="w-full h-10 bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 text-xs font-bold text-slate-600 appearance-none cursor-pointer hover:border-slate-300 transition-all focus:ring-2 focus:ring-slate-100 outline-none dark:bg-slate-900 dark:border-slate-800 dark:text-slate-400"
                        aria-label="Select template"
                    >
                        <option value="">Load an existing template...</option>
                        {templates.map((template) => (
                            <option key={template.id} value={template.id}>
                                {template.title}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Save Template Button */}
            <button
                onClick={() => setShowSaveModal(true)}
                disabled={!message.trim()}
                className="h-10 px-5 bg-white border border-slate-200 rounded-xl text-[10px] font-bold text-slate-600 uppercase tracking-widest flex items-center justify-center gap-2.5 transition-all hover:bg-slate-50 hover:border-slate-300 disabled:opacity-30 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-400"
            >
                <Save className="w-3.5 h-3.5" />
                Capture Template
            </button>

            <SaveTemplateModal
                isOpen={showSaveModal}
                onClose={() => setShowSaveModal(false)}
            />
        </div>
    );
}
