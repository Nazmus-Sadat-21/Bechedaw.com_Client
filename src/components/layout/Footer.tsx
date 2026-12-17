import Link from "next/link"
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaXTwitter } from "react-icons/fa6"
import { Mail, MapPin, Phone } from "lucide-react"

import { NewsletterForm } from "@/components/layout/NewsletterForm"
import { Container } from "@/components/shared/Container"
import { Logo } from "@/components/shared/Logo"
import { siteConfig } from "@/config/site"

const company = [
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Terms & Conditions", href: "/terms" },
]

const socials = [
  { label: "X", href: "https://x.com", icon: FaXTwitter },
  { label: "Facebook", href: "https://facebook.com", icon: FaFacebookF },
  { label: "Instagram", href: "https://instagram.com", icon: FaInstagram },
  { label: "LinkedIn", href: "https://linkedin.com", icon: FaLinkedinIn },
]

const linkClass = "text-sm text-bone/70 transition-colors hover:text-ignition"

export function Footer() {
  return (
    <footer className="mt-16 bg-graphite text-bone">
      <Container className="grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-4">
          <span className="inline-flex items-center gap-2">
            <Logo compact />
            <span className="font-display text-xl font-black tracking-[-0.04em]">
              bechedaw<span className="text-bone/60">.com</span>
            </span>
          </span>
          <p className="max-w-sm text-sm text-bone/70">{siteConfig.description}</p>
          <ul className="flex items-center gap-2">
            {socials.map(({ label, href, icon: Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex size-9 items-center justify-center rounded-full border border-graphite-600 text-bone transition-colors hover:border-ignition hover:bg-ignition hover:text-graphite"
                >
                  <Icon className="size-4" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-label="Quick links" className="lg:col-span-2">
          <h2 className="mb-4 font-mono text-xs uppercase tracking-widest text-ignition">
            Quick Links
          </h2>
          <ul className="flex flex-col gap-2.5">
            {siteConfig.links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Company" className="lg:col-span-2">
          <h2 className="mb-4 font-mono text-xs uppercase tracking-widest text-ignition">
            Company
          </h2>
          <ul className="flex flex-col gap-2.5">
            {company.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-5 flex flex-col gap-2.5 text-sm text-bone/70">
            <li className="flex items-center gap-2">
              <Mail className="size-4 shrink-0" aria-hidden="true" />
              support@bechedaw.com
            </li>
            <li className="flex items-center gap-2">
              <Phone className="size-4 shrink-0" aria-hidden="true" />
              +880 1700-000000
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="size-4 shrink-0" aria-hidden="true" />
              Dhaka, Bangladesh
            </li>
          </ul>
        </nav>

        <div className="md:col-span-2 lg:col-span-4">
          <h2 className="mb-4 font-mono text-xs uppercase tracking-widest text-ignition">
            Newsletter
          </h2>
          <p className="mb-3 text-sm text-bone/70">
            Fresh listings and marketplace tips, straight to your inbox.
          </p>
          <NewsletterForm />
        </div>
      </Container>
      <div className="border-t border-graphite-600">
        <Container className="py-4 text-center font-mono text-xs text-bone/60">
          &copy; {new Date().getFullYear()} bechedaw.com. All rights reserved.
        </Container>
      </div>
    </footer>
  )
}
