import React, { useState } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  Globe,
  Share2,
  MessageSquareHeart,
  Loader2,
} from 'lucide-react';
import { voluntraService } from '../services/voluntraService';
import { useAuth } from '../context/AuthContext';

export default function ContactPage() {
  const { showToast } = useAuth();
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!form.subject.trim()) nextErrors.subject = 'Please add a subject.';
    if (form.message.trim().length < 10) {
      nextErrors.message = 'Please enter a message of at least 10 characters.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await voluntraService.submitContactMessage(form);
      setSubmitted(true);
      setForm({ name: '', email: '', subject: '', message: '' });
      showToast('Message sent! Our team will respond within 1 business day.', 'success');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream-50 pb-20">
      <section className="bg-gradient-to-b from-forest-50/80 to-cream-50 border-b border-cream-200 pt-12 pb-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-teal-200 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-teal-800 shadow-soft">
            <MessageSquareHeart className="h-3.5 w-3.5 text-teal-600" />
            Contact Us
          </span>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-forest-950">
            Let’s build stronger communities together
          </h1>
          <p className="mt-2.5 text-base text-forest-800/80 max-w-2xl">
            Questions about volunteering, nonprofit onboarding, or partnerships? Send us a note and our community support team will be happy to help.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Contact Info Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl border border-cream-300 bg-white p-7 shadow-soft space-y-6">
              <h2 className="font-display text-xl font-bold text-forest-950">
                Contact Information
              </h2>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-50 text-teal-700 shrink-0">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-forest-950">Email</p>
                    <p className="text-forest-800/80">hello@voluntra.org</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-50 text-teal-700 shrink-0">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-forest-950">Support Line</p>
                    <p className="text-forest-800/80">+1 (512) 555-0199</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-50 text-teal-700 shrink-0">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-forest-950">Community Hub</p>
                    <p className="text-forest-800/80">500 Congress Ave, Suite 420, Austin, TX 78701</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-50 text-teal-700 shrink-0">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-forest-950">Office Hours</p>
                    <p className="text-forest-800/80">Mon – Fri, 9:00 AM – 6:00 PM CST</p>
                  </div>
                </div>
              </div>

              <div className="border-t border-cream-200 pt-5">
                <p className="text-xs font-bold uppercase tracking-wider text-forest-700">
                  Connect on Social
                </p>
                <div className="mt-3 flex items-center gap-3">
                  {[
                    { label: 'Website', icon: Globe },
                    { label: 'Community Share', icon: Share2 },
                    { label: 'Direct Email', icon: Mail },
                  ].map((social) => {
                    const Icon = social.icon;
                    return (
                      <button
                        key={social.label}
                        type="button"
                        onClick={() => showToast(`Opened ${social.label} link`, 'info')}
                        aria-label={social.label}
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-cream-300 bg-cream-50 text-forest-800 hover:border-teal-400 hover:text-teal-700 transition-colors"
                      >
                        <Icon className="h-4.5 w-4.5" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form Column */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-cream-300 bg-white p-7 sm:p-9 shadow-soft">
              {submitted ? (
                <div className="py-10 text-center space-y-4">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <h2 className="font-display text-2xl font-bold text-forest-950">
                    Thank you for reaching out!
                  </h2>
                  <p className="text-sm text-forest-800/80 max-w-md mx-auto">
                    We have received your message and a Voluntra coordinator will reply to your inbox shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="rounded-xl bg-gradient-brand px-5 py-2.5 text-sm font-semibold text-white shadow-soft"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <h2 className="font-display text-xl font-bold text-forest-950">
                    Send us a message
                  </h2>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="block text-xs font-bold uppercase tracking-wider text-forest-800">
                        Your Name *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Alex Rivera"
                        className="mt-1.5 w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm text-forest-950 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                      />
                      {errors.name && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.name}</p>}
                    </div>

                    <div>
                      <label htmlFor="contact-email" className="block text-xs font-bold uppercase tracking-wider text-forest-800">
                        Email Address *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="alex@example.com"
                        className="mt-1.5 w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm text-forest-950 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                      />
                      {errors.email && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.email}</p>}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-subject" className="block text-xs font-bold uppercase tracking-wider text-forest-800">
                      Subject *
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      placeholder="Nonprofit partnership inquiry"
                      className="mt-1.5 w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm text-forest-950 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    />
                    {errors.subject && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.subject}</p>}
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-xs font-bold uppercase tracking-wider text-forest-800">
                      Message *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Tell us how we can support you or your organization..."
                      className="mt-1.5 w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm text-forest-950 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    />
                    {errors.message && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.message}</p>}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-brand hover:bg-gradient-brand-hover px-6 py-3.5 text-sm font-semibold text-white shadow-soft hover:shadow-glow transition-all disabled:opacity-60"
                  >
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
