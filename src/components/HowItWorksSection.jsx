import React from 'react';
import { UserPlus, Compass, Send, Sparkles } from 'lucide-react';

const STEPS = [
  {
    step: 'Step 1',
    title: 'Sign Up',
    description: 'Create your volunteer account with your skills, location, and causes you care about.',
    icon: UserPlus,
  },
  {
    step: 'Step 2',
    title: 'Explore',
    description: 'Discover curated opportunities from verified NGOs that match your interests and schedule.',
    icon: Compass,
  },
  {
    step: 'Step 3',
    title: 'Apply',
    description: 'Choose an opportunity and register in seconds with instant application tracking.',
    icon: Send,
  },
  {
    step: 'Step 4',
    title: 'Make an Impact',
    description: 'Participate on-site or remotely, contribute meaningfully, and track your volunteer hours.',
    icon: Sparkles,
  },
];

export default function HowItWorksSection({ compact = false }) {
  return (
    <section className={compact ? 'py-16 sm:py-20' : 'py-14 sm:py-20'} id="how-it-works">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full bg-forest-50 border border-forest-200 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-forest-700">
            How It Works
          </span>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-forest-950">
            From intention to action in four simple steps
          </h2>
          <p className="mt-3 text-base text-forest-800/80">
            Whether you have two hours on a Saturday or want to mentor every week, Voluntra makes stepping up effortless.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative rounded-3xl border border-cream-300/80 bg-white p-6 shadow-soft hover:shadow-elevated transition-all duration-300 flex flex-col"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-brand text-cream-50 shadow-soft">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-display text-xs font-bold uppercase tracking-widest text-teal-700 bg-teal-50 border border-teal-100 rounded-full px-3 py-1">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl font-bold text-forest-950">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-forest-800/80 leading-relaxed flex-1">
                  {item.description}
                </p>
                <div className="mt-5 h-1 w-12 rounded-full bg-gradient-to-r from-forest-600 to-teal-400 opacity-75" />
                {idx < STEPS.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="hidden lg:block absolute top-12 -right-3 h-0.5 w-6 bg-teal-300/70"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
