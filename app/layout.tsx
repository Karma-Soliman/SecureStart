import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import NavLink from "@/components/NavLink"
import Link from "next/link"
import ShieldIcon from "@/components/ShieldIcon"
import "./globals.css"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "SecureStart",
  description: "Explore essential web security practices for your projects.",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a className="skip-link" href="#page-content">Skip to content</a>
        <header className="site-header">
          <div className="header-inner">
            <Link href="/" className="brand"><span className="brand-mark"><ShieldIcon /></span>SecureStart</Link>

            <nav aria-label="Main navigation">
              <ul className="site-nav">
                <li>
                  <NavLink href="/">Workspace</NavLink>
                </li>
                <li>
                  <NavLink href="/controls">Controls</NavLink>
                </li>
              </ul>
            </nav>
          </div>
        </header>

        <div id="page-content" tabIndex={-1} className="site-content">{children}</div>

        <footer className="site-footer">
          <div className="footer-inner"><p><strong>SecureStart</strong> · Better security starts with awareness.</p><p>Learn. Review. Improve.</p></div>
        </footer>
      </body>
    </html>
  )
}
