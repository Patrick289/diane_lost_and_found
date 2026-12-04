import { Head, Link, usePage } from "@inertiajs/react";
import { Search, MapPin, Package, CheckCircle2 } from "lucide-react";
import type { PropsWithChildren } from "react";

export type Item = {
    id: number;
    user_id: number;
    title: string;
    type: "lost" | "found";
    category: string;
    description: string;
    location: string;
    occurred_on: string;
    photo_path: string | null;
    status: string;
    user: { name: string };
};
export const field =
    "w-full rounded-xl border border-input bg-card px-4 py-3 text-base text-foreground focus:outline-none focus:ring-2 focus:ring-ring";
export const primary =
    "inline-flex items-center justify-center gap-2 rounded-xl border border-primary bg-primary px-5 py-3 font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50";
export const secondary =
    "inline-flex items-center justify-center rounded-xl border border-input bg-card px-4 py-3 font-semibold text-foreground hover:bg-accent";
export function Shell({ children, title }: PropsWithChildren<{ title: string }>) {
    const { props: { auth, success }, url } = usePage();
    const currentUrl = new URL(url, 'http://localhost');
    const path = currentUrl.pathname;
    const reporting = path === '/items/create' || /^\/items\/\d+\/edit$/.test(path);
    const mine = !reporting && currentUrl.searchParams.get('mine') === '1';
    const responded = !reporting && currentUrl.searchParams.get('responded') === '1';
    const account = path.startsWith('/settings') || path.endsWith('/dashboard');
    const browse = !reporting && !mine && !responded && !account;
    const navClass = (active: boolean) =>
        `inline-flex items-center justify-center rounded-xl px-4 py-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${active ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-accent hover:text-accent-foreground'}`;
    return (
        <div className="min-h-screen bg-background text-base text-foreground">
            <Head title={title} />
            <header className="border-b border-border bg-card">
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
                    <Link
                        href="/"
                        className="flex items-center gap-3 text-2xl font-extrabold tracking-tight"
                    >
                        <span className="rounded-xl bg-secondary p-2 text-primary">
                            <Search size={24} />
                        </span>
                        FoundIt
                        <span className="hidden text-sm font-normal tracking-normal text-muted-foreground sm:inline">
                            Lost things. Found together.
                        </span>
                    </Link>
                    <nav
                        aria-label="Main navigation"
                        className="flex flex-wrap items-center gap-4 text-sm font-semibold"
                    >
                        {auth.user && (
                            <Link
                                href="/settings/profile"
                                className={navClass(account)}
                                aria-current={account ? "page" : undefined}
                            >
                                My account
                            </Link>
                        )}
                        <Link href="/items/create" className={navClass(reporting)} aria-current={reporting ? "page" : undefined}>
                            Report an item
                        </Link>
                        <Link href="/items" className={navClass(browse)} aria-current={browse ? "page" : undefined}>Browse items</Link>
                        {auth.user ? (
                            <>
                                <Link href="/items?mine=1" className={navClass(mine)} aria-current={mine ? "page" : undefined}>My reports</Link>
                                <Link href="/items?responded=1" className={navClass(responded)} aria-current={responded ? "page" : undefined}>My responses</Link>
                                <Link href="/logout" method="post" as="button" className={navClass(false)}>
                                    Log out
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link href="/login">Sign in</Link>
                                <Link href="/register">Create account</Link>
                            </>
                        )}
                    </nav>
                </div>
            </header>
            <main className="mx-auto max-w-7xl px-6 py-8">
                {typeof success === "string" && (
                    <div
                        role="status"
                        className="mb-6 flex items-center gap-2 rounded-xl border border-border bg-accent p-4 text-secondary-foreground"
                    >
                        <CheckCircle2 size={20} />
                        {success}
                    </div>
                )}
                {children}
            </main>
            <footer className="mx-auto mt-12 flex max-w-7xl flex-wrap justify-between gap-3 border-t border-border px-6 py-8 text-sm text-muted-foreground">
                <span>FoundIt · A little help goes a long way.</span>
                <span>Verify ownership before arranging a safe handover.</span>
            </footer>
        </div>
    );
}
export function Photo({ item, large = false }: { item: Item; large?: boolean }) {
    return (
        <div
            className={`flex items-center justify-center overflow-hidden bg-gradient-to-br from-accent to-secondary ${large ? "aspect-[4/3] rounded-2xl" : "aspect-[16/10]"}`}
        >
            {item.photo_path ? (
                <img
                    src={`/storage/${item.photo_path}`}
                    alt={item.title}
                    className="h-full w-full object-cover"
                />
            ) : (
                <div className="flex flex-col items-center gap-3 text-primary">
                    <Package size={large ? 80 : 48} strokeWidth={1} />
                    <span className="text-sm">{item.category}</span>
                </div>
            )}
        </div>
    );
}
export function Status({ item }: { item: Item }) {
    return (
        <span
            className={`rounded-full px-3 py-1 text-sm font-semibold ${item.status !== "open" ? "bg-muted text-muted-foreground" : item.type === "lost" ? "bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200" : "bg-accent text-primary"}`}
        >
            {item.status === "open"
                ? `${item.type === "lost" ? "Lost" : "Found"} item`
                : item.status === "returned"
                  ? "Reunited"
                  : "Closed"}
        </span>
    );
}
export function Location({ item }: { item: Item }) {
    return (
        <span className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin size={16} className="shrink-0" />
            {item.location}
        </span>
    );
}
export function ErrorText({ message }: { message?: string }) {
    return message ? (
        <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-300">
            {message}
        </p>
    ) : null;
}
