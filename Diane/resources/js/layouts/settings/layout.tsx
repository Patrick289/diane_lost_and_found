import { Link, usePage } from '@inertiajs/react';
import { Palette, ShieldCheck, UserRound, Users } from 'lucide-react';
import type { PropsWithChildren } from 'react';
import { TeamSwitcher } from '@/components/team-switcher';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { Shell } from '@/pages/find-it/shared';
import { edit as editAppearance } from '@/routes/appearance';
import { edit as editProfile } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';
import { index as teams } from '@/routes/teams';

const sections = [
    { title: 'Profile', href: editProfile(), icon: UserRound },
    { title: 'Security', href: editSecurity(), icon: ShieldCheck },
    { title: 'Teams', href: teams(), icon: Users },
    { title: 'Appearance', href: editAppearance(), icon: Palette },
];

export default function SettingsLayout({ children }: PropsWithChildren) {
    const { isCurrentOrParentUrl } = useCurrentUrl();
    const { auth } = usePage().props;

    return (
        <Shell title="Account settings">
            <div className="mx-auto max-w-4xl">
                <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
                    <div>
                        <p className="mb-2 text-sm font-semibold tracking-widest text-primary uppercase">My account</p>
                        <h1 className="text-3xl font-bold tracking-tight">Account settings</h1>
                        <p className="mt-3 text-muted-foreground">Manage your profile, security, and personal preferences.</p>
                    </div>
                    <div className="rounded-2xl border border-border bg-card px-4 py-3">
                        <p className="mb-1 px-2 text-sm font-semibold">{auth.user.name}</p>
                        <TeamSwitcher inHeader />
                    </div>
                </div>
                <nav aria-label="Account settings" className="mb-6 flex flex-wrap gap-2 rounded-2xl border border-border bg-card p-2">
                    {sections.map(({ title, href, icon: Icon }) => {
                        const active = isCurrentOrParentUrl(href);
                        return (
                            <Link
                                key={title}
                                href={href}
                                aria-current={active ? 'page' : undefined}
                                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'}`}
                            >
                                <Icon size={18} aria-hidden="true" />
                                {title}
                            </Link>
                        );
                    })}
                </nav>
                <section className="space-y-10 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8 md:p-10">
                    {children}
                </section>
            </div>
        </Shell>
    );
}
