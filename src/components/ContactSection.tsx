import { playMechanicalTick } from "../lib/audioFoley";
import { PRINCIPAL_PROFILE } from "../lib/siteConfig";
import { IconArrowUpRight, IconMail } from "./Icons";

interface ContactSectionProps {
  soundEnabled: boolean;
}

export function ContactSection({ soundEnabled }: ContactSectionProps) {
  return (
    <section id="contact" aria-labelledby="contact-heading" className="mt-14">
      <div className="rounded-[20px] border border-[var(--border-hairline)] bg-[var(--bg-well)] p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="max-w-[56ch]">
            <h2
              id="contact-heading"
              className="m-0 font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--ink-secondary)]"
            >
              Mandates &amp; Direct Contact
            </h2>
            <p className="mt-1.5 mb-0 text-sm leading-relaxed text-[var(--ink-primary)]">
              Available for high-impact AI Systems, Forward-Deployed Engineering, and GTM
              Architecture mandates. {PRINCIPAL_PROFILE.location}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`mailto:${PRINCIPAL_PROFILE.email}`}
              onClick={() => playMechanicalTick("click", soundEnabled)}
              className="spring-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[var(--control-active-bg)] px-4 font-mono text-[11px] font-medium text-[var(--control-active-ink)] no-underline"
            >
              <IconMail className="h-3.5 w-3.5" />
              <span>{PRINCIPAL_PROFILE.email}</span>
            </a>
            <a
              href={PRINCIPAL_PROFILE.cupelxChallengeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="spring-btn inline-flex min-h-[40px] items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 font-mono text-[11px] font-medium text-[var(--ink-primary)] no-underline"
            >
              <span>30s Live Audit</span>
              <IconArrowUpRight className="h-3 w-3" />
            </a>
            <a
              href={PRINCIPAL_PROFILE.cupelxArchitectureUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="spring-btn inline-flex min-h-[40px] items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 font-mono text-[11px] font-medium text-[var(--ink-secondary)] no-underline hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
            >
              <span>CupelX Architecture</span>
              <IconArrowUpRight className="h-3 w-3" />
            </a>
            <a
              href={PRINCIPAL_PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="spring-btn inline-flex min-h-[40px] items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 font-mono text-[11px] font-medium text-[var(--ink-primary)] no-underline"
            >
              <span>LinkedIn</span>
              <IconArrowUpRight className="h-3 w-3" />
            </a>
            <a
              href={PRINCIPAL_PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="spring-btn inline-flex min-h-[40px] items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 font-mono text-[11px] font-medium text-[var(--ink-secondary)] no-underline hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
            >
              <span>GitHub</span>
              <IconArrowUpRight className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
