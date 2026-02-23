import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
    title: 'Outlook AI Assistant',
    description: 'Multi-agent AI assistant for Outlook with policy and contract management',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}
