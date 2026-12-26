import { playMechanicalTick } from "../lib/audioFoley";
import { DOWNLOADABLE_BRIEFS, PRINCIPAL_PROFILE } from "../lib/siteConfig";
import { IconArrowUpRight, IconDownload, IconMail, IconPhone } from "./Icons";

interface BriefsSectionProps {
  soundEnabled: boolean;
}

export function BriefsSection({ soundEnabled }: BriefsSectionProps) {
  return (
    <section id="briefs" aria-labelledby="briefs-heading" className="mt-14">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-4">
        <h2
          id="briefs-heading"
          className="m-0 text-xl font-semibold tracking-[-0.02em] text-[var(--ink-primary)]"
        >
          Dossier &amp;{" "}
          <span className="font-display italic font-semibold">Role CVs</span>
        </h2>
        <span className="font-mono text-xs text-[var(--ink-secondary)]">
          Verified 1-page A4 PDF briefs
        </span>
      </div>

      <div className="divide-y divide-[var(--border-hairline)] rounded-[20px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        {DOWNLOADABLE_BRIEFS.map((brief) => (
          <div
            key={brief.id}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3.5 sm:gap-5 sm:px-5"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold tracking-[-0.015em] text-[var(--ink-primary)] sm:text-[15px]">
                  {brief.title}
                </span>
                <span className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-well)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--ink-secondary)]">
                  {brief.badge}
                </span>
              </div>
              <p className="mt-0.5 mb-0 text-xs text-[var(--ink-secondary)] sm:text-[13px]">
                {brief.subtitle}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <a
                href={brief.href}
                download={brief.filename}
                onClick={() => playMechanicalTick("snap", soundEnabled)}
                className="spring-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[var(--control-active-bg)] px-3.5 font-mono text-[11px] font-medium text-[var(--control-active-ink)] no-underline"
              >
                <IconDownload className="h-3.5 w-3.5" />
                <span>Download</span>
              </a>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-[20px] border border-[var(--border-hairline)] bg-[var(--bg-well)] p-4 sm:p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="max-w-[56ch]">
            <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-secondary)]">
              Mandates &amp; Direct Contact
            </div>
            <p className="mt-1 mb-0 text-sm leading-relaxed text-[var(--ink-primary)]">
              Available for high-impact AI Systems, Forward-Deployed Engineering, and GTM
              Architecture mandates across GCC (Dubai/Riyadh), Europe (CET), and global remote
              teams.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`mailto:${PRINCIPAL_PROFILE.email}`}
              onClick={() => playMechanicalTick("click", soundEnabled)}
              className="spring-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 font-mono text-[11px] font-medium text-[var(--ink-primary)] no-underline"
            >
              <IconMail className="h-3.5 w-3.5" />
              <span>{PRINCIPAL_PROFILE.email}</span>
            </a>
            <a
              href={PRINCIPAL_PROFILE.phoneHref}
              onClick={() => playMechanicalTick("click", soundEnabled)}
              className="spring-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 font-mono text-[11px] font-medium text-[var(--ink-primary)] no-underline hover:border-[var(--border-strong)]"
            >
              <IconPhone className="h-3.5 w-3.5" />
              <span>{PRINCIPAL_PROFILE.phone}</span>
            </a>
            <a
              href={PRINCIPAL_PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="spring-btn inline-flex min-h-[40px] items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-transparent px-3 font-mono text-[11px] font-medium text-[var(--ink-secondary)] no-underline hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
            >
              <span>LinkedIn</span>
              <IconArrowUpRight className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
