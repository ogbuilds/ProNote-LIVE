import type { Metadata } from "next";
import { Providers } from "@/components/Providers";
import "./globals.css";

export const metadata: Metadata = {
    title: "ProNote | Professional Message Rewriter",
    description:
        "Transform any message into professional, concise business notes with clear next steps. Ready for WhatsApp, Email, or Slack.",
    keywords: [
        "professional writing",
        "message rewriter",
        "business communication",
        "AI writing assistant",
    ],
    authors: [{ name: "ProNote" }],
    openGraph: {
        title: "ProNote | Professional Message Rewriter",
        description:
            "Transform any message into professional, concise business notes with clear next steps.",
        type: "website",
    },
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className="min-h-screen bg-background">
                <Providers>{children}</Providers>
            </body>
        </html>
    );
}
