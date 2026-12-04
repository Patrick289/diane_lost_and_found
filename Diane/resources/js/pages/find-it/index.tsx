import { Link, router } from "@inertiajs/react";
import { Search, SlidersHorizontal, Plus } from "lucide-react";
import { useState } from "react";
import { Shell, Photo, Status, Location, field, primary, secondary } from "./shared";
import type { Item } from "./shared";

type Props = {
    items: {
        data: Item[];
        total: number;
        links: { url: string | null; label: string; active: boolean }[];
    };
    filters: {
        q?: string;
        type?: string;
        category?: string;
        status?: string;
        mine?: string;
        responded?: string;
    };
    categories: string[];
    stats: { lost: number; found: number; returned: number };
};
export default function Index({ items, filters, categories, stats }: Props) {
    const [q, setQ] = useState(filters.q ?? "");
    function filter(values: Record<string, string>) {
        router.get("/items", { ...filters, q, ...values }, { preserveState: true, replace: true });
    }
    return (
        <Shell title="Lost & found">
            <section className="relative mb-8 overflow-hidden rounded-3xl border border-border bg-secondary px-7 py-10 text-secondary-foreground md:px-12 md:py-14">
                <div className="relative z-10 max-w-2xl">
                    <p className="mb-4 text-sm font-semibold tracking-widest text-muted-foreground uppercase">
                        Your community lost & found
                    </p>
                    <h1 className="text-4xl leading-tight font-bold tracking-tight md:text-5xl">
                        Let’s bring your things
                        <br />
                        back where they belong.
                    </h1>
                    <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
                        Lost something important? Found something that isn’t yours? A small act can
                        make someone’s day.
                    </p>
                    <div className="mt-7 flex flex-wrap gap-3">
                        <Link
                            href="/items/create?type=lost"
                            className="rounded-xl bg-card px-5 py-3 font-semibold text-foreground"
                        >
                            I lost something
                        </Link>
                        <Link
                            href="/items/create?type=found"
                            className="rounded-xl border border-border bg-secondary text-secondary-foreground hover:bg-accent px-5 py-3 font-semibold"
                        >
                            I found something
                        </Link>
                    </div>
                </div>
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-10 hidden w-64 items-center justify-center xl:flex"
                >
                    <div className="absolute h-72 w-52 rounded-t-full border border-primary/20" />
                    <div className="absolute h-60 w-40 rounded-t-full border border-primary/15" />
                    <div className="flex h-28 w-28 items-center justify-center rounded-full border border-primary/25 bg-card/30">
                        <Search className="h-12 w-12 text-primary/60" strokeWidth={1} />
                    </div>
                    <div className="absolute bottom-10 h-px w-64 bg-primary/20" />
                </div>
            </section>
            <div className="mb-10 grid grid-cols-3 gap-3 md:gap-6">
                {[
                    [stats.lost, "Looking for their owners"],
                    [stats.found, "Found & waiting"],
                    [stats.returned, "Happy reunions"],
                ].map(([number, label]) => (
                    <div key={label} className="rounded-2xl border border-border bg-card p-5">
                        <p className="text-3xl font-bold text-primary">{number}</p>
                        <p className="mt-1 text-sm text-muted-foreground">{label}</p>
                    </div>
                ))}
            </div>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">
                        {filters.mine
                            ? "My reports"
                            : filters.responded
                              ? "My responses"
                              : "The community board"}
                    </h2>
                    <p className="mt-1 text-muted-foreground">
                        {filters.mine
                            ? "Manage your reports and review responses."
                            : filters.responded
                              ? "Open a report to check the status of your response."
                              : "One search could lead to a happy reunion."}
                    </p>
                </div>
                <span className="text-sm text-muted-foreground">
                    {items.total} {items.total === 1 ? "report" : "reports"}
                </span>
            </div>
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    filter({});
                }}
                className="mb-6 flex flex-wrap gap-3 rounded-2xl border border-border bg-card p-4"
            >
                <div className="relative min-w-48 flex-1">
                    <Search size={20} className="absolute top-3.5 left-3 text-muted-foreground" />
                    <input
                        aria-label="Search items or locations"
                        placeholder="Search items, descriptions, or locations…"
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        className={`${field} pl-10`}
                    />
                </div>
                <select
                    aria-label="Report type"
                    value={filters.type ?? ""}
                    onChange={(e) => filter({ type: e.target.value })}
                    className={`${field} w-auto`}
                >
                    <option value="">Lost & found</option>
                    <option value="lost">Lost items</option>
                    <option value="found">Found items</option>
                </select>
                <select
                    aria-label="Category"
                    value={filters.category ?? ""}
                    onChange={(e) => filter({ category: e.target.value })}
                    className={`${field} w-auto`}
                >
                    <option value="">All categories</option>
                    {categories.map((c) => (
                        <option key={c}>{c}</option>
                    ))}
                </select>
                <select
                    aria-label="Status"
                    value={filters.status ?? ""}
                    onChange={(e) => filter({ status: e.target.value })}
                    className={`${field} w-auto`}
                >
                    <option value="">All statuses</option>
                    <option value="open">Open</option>
                    <option value="returned">Reunited</option>
                    <option value="closed">Closed</option>
                </select>
                <button className={primary}>
                    <SlidersHorizontal size={18} />
                    Search
                </button>
                {Object.values(filters).some(Boolean) && (
                    <Link href="/items" className={secondary}>
                        Clear
                    </Link>
                )}
            </form>
            {items.data.length ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {items.data.map((item) => (
                        <Link
                            key={item.id}
                            href={`/items/${item.id}`}
                            className="group overflow-hidden rounded-2xl border border-border bg-card transition hover:-translate-y-1 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-ring"
                        >
                            <Photo item={item} />
                            <div className="p-5">
                                <div className="mb-4 flex items-center justify-between gap-2">
                                    <Status item={item} />
                                    <span className="text-sm text-muted-foreground">
                                        {item.occurred_on}
                                    </span>
                                </div>
                                <h3 className="mb-2 text-xl font-bold group-hover:text-primary">
                                    {item.title}
                                </h3>
                                <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                                    {item.description}
                                </p>
                                <Location item={item} />
                            </div>
                        </Link>
                    ))}
                </div>
            ) : (
                <div className="rounded-2xl border border-dashed border-input bg-card px-6 py-16 text-center">
                    <Search className="mx-auto mb-4 text-primary" size={40} />
                    <h3 className="text-xl font-bold">
                        {Object.values(filters).some(Boolean)
                            ? "No matching reports"
                            : "Be the first to help someone reconnect"}
                    </h3>
                    <p className="mt-2 mb-6 text-muted-foreground">
                        Try a broader search, or create a report so others can help.
                    </p>
                    <Link href="/items/create" className={primary}>
                        <Plus size={18} />
                        Report an item
                    </Link>
                </div>
            )}
            <nav aria-label="Pagination" className="mt-8 flex flex-wrap justify-center gap-2">
                {items.links.map((link, i) =>
                    link.url ? (
                        <Link
                            key={i}
                            href={link.url}
                            aria-current={link.active ? "page" : undefined}
                            className={link.active ? primary : secondary}
                        >
                            {link.label
                                .replace(/&laquo;|&raquo;/g, "")
                                .replace(/<[^>]*>/g, "")
                                .trim()}
                        </Link>
                    ) : (
                        <span key={i} className="px-4 py-3 text-muted-foreground">
                            {link.label.replace(/&laquo;|&raquo;/g, "").trim()}
                        </span>
                    ),
                )}
            </nav>
        </Shell>
    );
}
