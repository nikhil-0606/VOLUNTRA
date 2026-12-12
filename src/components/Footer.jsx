import React from 'react';
import { Link } from 'react-router-dom';
import { Globe, HeartHandshake, Mail, MapPin, Share2 } from 'lucide-react';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="bg-forest-950 text-cream-100 border-t border-forest-800">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Logo light showTagline />
            <p className="text-sm text-cream-200/80 leading-relaxed max-w-xs">
              Connecting compassionate volunteers with trusted nonprofits, grassroots initiatives, and neighborhood drives.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="#social-globe"
                onClick={(e) => e.preventDefault()}
                aria-label="Voluntra Community Web"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-900 text-teal-300 hover:bg-forest-800 transition-colors"
              >
                <Globe className="h-4 w-4" />
              </a>
              <a
                href="#social-share"
                onClick={(e) => e.preventDefault()}
                aria-label="Share Voluntra"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-900 text-teal-300 hover:bg-forest-800 transition-colors"
              >
                <Share2 className="h-4 w-4" />
              </a>
              <Link
                to="/contact"
                aria-label="Email Voluntra"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-900 text-teal-300 hover:bg-forest-800 transition-colors"
              >
                <Mail className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-teal-300">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-cream-200/80">
              <li>
                <Link to="/opportunities" className="hover:text-white transition-colors">
                  Explore Opportunities
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-white transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About Us &amp; Mission
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-teal-300">
              Get Started
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-cream-200/80">
              <li>
                <Link to="/register" className="hover:text-white transition-colors">
                  Become a Volunteer
                </Link>
              </li>
              <li>
                <Link to="/register?role=organization" className="hover:text-white transition-colors">
                  Register an Organization
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  Sign In to Dashboard
                </Link>
              </li>
              <li>
                <Link to="/opportunities?category=Environment" className="hover:text-white transition-colors">
                  Featured Drives
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-teal-300">
              Reach Out
            </h3>
            <div className="flex items-start gap-2.5 text-sm text-cream-200/80">
              <Mail className="h-4 w-4 text-teal-400 mt-0.5 shrink-0" />
              <span>hello@voluntra.org</span>
            </div>
            <div className="flex items-start gap-2.5 text-sm text-cream-200/80">
              <MapPin className="h-4 w-4 text-teal-400 mt-0.5 shrink-0" />
              <span>500 Congress Ave, Suite 420, Austin, TX</span>
            </div>
            <div className="rounded-2xl bg-forest-900/90 border border-forest-800 p-3.5 text-xs text-cream-200/85 flex items-center gap-2.5">
              <HeartHandshake className="h-5 w-5 text-teal-400 shrink-0" />
              <span>Trusted tools for local nonprofits &amp; changemakers.</span>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-forest-800/80 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-cream-200/60">
          <p>© {new Date().getFullYear()} VOLUNTRA. All rights reserved.</p>
          <p>Small Acts. Big Impact.</p>
        </div>
      </div>
    </footer>
  );
}
