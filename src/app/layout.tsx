import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import { SettingsProvider } from "@/contexts/SettingsContext";
import { RecordsProvider } from "@/contexts/RecordsContext";
import { AppShell } from "@/components/AppShell";
import { GROUP_NAME } from "@/lib/data";

export const metadata: Metadata = {
  title: `${GROUP_NAME} — 團務系統`,
  description: "新竹市山風複式童軍團團務管理系統",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-TW">
      <body className="font-sans antialiased">
        <SettingsProvider>
          <RecordsProvider>
            <AuthProvider>
              <div className="min-h-screen bg-background">
                <AppShell>{children}</AppShell>
              </div>
            </AuthProvider>
          </RecordsProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
