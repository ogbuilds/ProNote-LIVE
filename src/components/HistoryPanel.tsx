"use client";

import { useAppStore } from "@/stores/app-store";
import { formatDateTime, truncate, cn } from "@/lib/utils";
import { X, Clock, Trash2, RotateCcw, Calendar } from "lucide-react";

export function HistoryPanel() {
    const { history, showHistory, toggleHistory, loadFromHistory, clearHistory } =
        useAppStore();

    return (
        <>
            {/* History Drawer */}
            <div
                className={cn(
                    "fixed inset-y-0 right-0 z-50 w-full sm:w-[480px] bg-white border-l border-slate-200 shadow-dashboard transform transition-transform duration-500 ease-in-out dark:bg-slate-950 dark:border-slate-800",
                    showHistory ? "translate-x-0" : "translate-x-full"
                )}
                role="dialog"
                aria-modal="true"
                aria-label="History panel"
            >
                <div className="h-full flex flex-col">
                    {/* Header */}
                    <div className="flex items-center justify-between p-8 border-b border-slate-100 dark:border-slate-800">
                        <div>
                            <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-3 dark:text-white">
                                <Clock className="w-5 h-5 text-slate-400" />
                                Transformation History
                            </h2>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                                Review your professional assets
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            {history.length > 0 && (
                                <button
                                    onClick={clearHistory}
                                    className="p-2.5 hover:bg-rose-50 rounded-xl text-slate-400 hover:text-rose-600 transition-all dark:hover:bg-rose-950/30"
                                    title="Clear History"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            )}
                            <button
                                onClick={toggleHistory}
                                className="p-2.5 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-slate-900 transition-all dark:hover:bg-slate-900"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                    </div>

                    {/* History List */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-hide">
                        {history.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-center py-12">
                                <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center mb-4 dark:bg-slate-900">
                                    <Clock className="w-8 h-8 text-slate-200" />
                                </div>
                                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest dark:text-white">Empty Vault</h3>
                                <p className="text-xs text-slate-400 mt-1 font-medium">Your historical rewrites will be stored here</p>
                            </div>
                        ) : (
                            history.map((item) => (
                                <div
                                    key={item.id}
                                    className="bg-white rounded-2xl border border-slate-100 p-5 hover:border-slate-300 transition-all shadow-soft group dark:bg-slate-900 dark:border-slate-800 dark:hover:border-slate-700"
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex flex-col">
                                            <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1.5 uppercase tracking-tight">
                                                <Calendar className="w-3 h-3" />
                                                {formatDateTime(item.createdAt)}
                                            </div>
                                        </div>
                                        <div className="flex gap-1.5">
                                            <span className="px-2 py-0.5 rounded-lg bg-slate-50 border border-slate-100 text-[9px] font-bold text-slate-500 uppercase tracking-tight dark:bg-slate-800 dark:border-slate-700">
                                                {item.input.audience}
                                            </span>
                                            <span className="px-2 py-0.5 rounded-lg bg-slate-50 border border-slate-100 text-[9px] font-bold text-slate-500 uppercase tracking-tight dark:bg-slate-800 dark:border-slate-700">
                                                {item.input.channel}
                                            </span>
                                        </div>
                                    </div>

                                    <p className="text-slate-600 text-xs font-medium leading-relaxed mb-4 group-hover:text-slate-900 transition-colors dark:text-slate-400 dark:group-hover:text-slate-200">
                                        {truncate(item.input.message, 140)}
                                    </p>

                                    <button
                                        onClick={() => {
                                            loadFromHistory(item);
                                            toggleHistory();
                                        }}
                                        className="w-full h-9 flex items-center justify-center gap-2 rounded-xl bg-slate-50 border border-slate-100 text-[10px] font-bold text-slate-900 uppercase tracking-widest hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-all dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-white dark:hover:text-slate-900"
                                    >
                                        <RotateCcw className="w-3 h-3" />
                                        Restore Asset
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Backdrop */}
            {showHistory && (
                <div
                    className="fixed inset-0 z-40 bg-slate-900/20 backdrop-blur-sm animate-fade-in"
                    onClick={toggleHistory}
                    aria-hidden="true"
                />
            )}
        </>
    );
}
