import type { Metadata } from "next";
import { Bricolage_Grotesque, Public_Sans } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { APP_DESCRIPTION, APP_NAME } from "@constants/app";
import { AppProviders } from "@/components/providers/AppProviders";
import { Header } from "@/components/organisms/Header";
import "./globals.css";

const display = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const sans = Public_Sans({ variable: "--font-public-sans", subsets: ["latin"] });

export const metadata: Metadata = { title: APP_NAME, description: APP_DESCRIPTION };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <ClerkProvider>
          <AppProviders>
            <Header />
            {children}
          </AppProviders>
        </ClerkProvider>
      </body>
    </html>
  );
}
