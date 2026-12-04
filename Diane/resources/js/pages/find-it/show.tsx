import { Link, router, useForm, usePage } from "@inertiajs/react";
import { CalendarDays, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Shell, Photo, Status, Location, field, primary, secondary, ErrorText } from "./shared";
import type { Item } from "./shared";
type Claim = {
    id: number;
    user_id: number;
    proof: string;
    contact: string;
    status: string;
    user: { name: string };
};
export default function Show({ item, claims }: { item: Item; claims: Claim[] }) {
    const { auth } = usePage().props;
    const owner = auth.user?.id === item.user_id;
    const form = useForm({ proof: "", contact: "" });
    const [busy, setBusy] = useState(false);
    function review(claim: Claim, status: string) {
        if (
            status === "approved" &&
            !window.confirm(
                "Confirm you have verified ownership and arranged the handover. This will mark the item as reunited and resolve other responses.",
            )
        )
            return;
        setBusy(true);
        router.patch(
            `/items/${item.id}/claims/${claim.id}`,
            { status },
            { onFinish: () => setBusy(false) },
        );
    }
    function close(status: string) {
        if (
            !window.confirm(
                status === "returned"
                    ? "Mark this item as reunited? Pending responses will be closed."
                    : "Close this report? Pending responses will be closed.",
            )
        )
            return;
        setBusy(true);
        router.patch(`/items/${item.id}/status`, { status }, { onFinish: () => setBusy(false) });
    }
    return (
        <Shell title={item.title}>
            <Link href="/items" className="text-sm font-semibold text-primary">
                Back to board
            </Link>
            <div className="mt-6 grid items-start gap-8 lg:grid-cols-2">
                <div>
                    <Photo item={item} large />
                    <div className="mt-5 flex items-start gap-3 rounded-2xl border border-border bg-accent p-5 text-sm leading-relaxed text-secondary-foreground">
                        <ShieldCheck className="shrink-0" size={24} />
                        <p>
                            Keep the reunion safe. Verify a unique detail, meet in a public place,
                            and never send money to recover an item.
                        </p>
                    </div>
                </div>
                <div>
                    <Status item={item} />
                    <h1 className="mt-5 text-3xl font-bold tracking-tight md:text-4xl">
                        {item.title}
                    </h1>
                    <div className="mt-5 space-y-3">
                        <Location item={item} />
                        <p className="flex items-center gap-2 text-sm text-muted-foreground">
                            <CalendarDays size={16} />
                            {item.type === "lost" ? "Last seen" : "Found on"} {item.occurred_on}
                        </p>
                        <p className="text-sm text-muted-foreground">
                            {item.category} · Reported by {item.user.name}
                        </p>
                    </div>
                    <h2 className="mt-8 mb-3 text-lg font-bold">About this item</h2>
                    <p className="whitespace-pre-wrap leading-relaxed text-muted-foreground">
                        {item.description}
                    </p>
                    {owner && (
                        <div className="mt-7 flex flex-wrap gap-3">
                            <Link href={`/items/${item.id}/edit`} className={secondary}>
                                Edit report
                            </Link>
                            {item.status === "open" && (
                                <>
                                    <button
                                        disabled={busy}
                                        onClick={() => close("returned")}
                                        className={primary}
                                    >
                                        Mark as reunited
                                    </button>
                                    <button
                                        disabled={busy}
                                        onClick={() => close("closed")}
                                        className={secondary}
                                    >
                                        Close report
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                    {!owner && item.status === "open" && !claims.length && (
                        <section className="mt-8 rounded-2xl border border-border bg-card p-6">
                            <h2 className="text-xl font-bold">
                                {item.type === "found"
                                    ? "Does this belong to you?"
                                    : "Have you found this item?"}
                            </h2>
                            <p className="mt-2 mb-5 text-sm leading-relaxed text-muted-foreground">
                                Share a unique detail and a way to reach you. Only the report owner
                                can see your response.
                            </p>
                            {auth.user ? (
                                <form
                                    className="space-y-4"
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        form.post(`/items/${item.id}/claims`);
                                    }}
                                >
                                    <label className="block space-y-2">
                                        <span className="font-semibold">
                                            {item.type === "found"
                                                ? "Proof of ownership"
                                                : "Details of what you found"}
                                        </span>
                                        <textarea
                                            required
                                            minLength={20}
                                            maxLength={3000}
                                            rows={4}
                                            placeholder="Describe identifying details that are not in the report…"
                                            className={field}
                                            value={form.data.proof}
                                            onChange={(e) => form.setData("proof", e.target.value)}
                                        />
                                        <ErrorText message={form.errors.proof} />
                                    </label>
                                    <label className="block space-y-2">
                                        <span className="font-semibold">Contact details</span>
                                        <input
                                            required
                                            maxLength={200}
                                            placeholder="Email address or phone number"
                                            className={field}
                                            value={form.data.contact}
                                            onChange={(e) =>
                                                form.setData("contact", e.target.value)
                                            }
                                        />
                                        <ErrorText message={form.errors.contact} />
                                    </label>
                                    <button disabled={form.processing} className={primary}>
                                        {form.processing ? "Sending…" : "Send response"}
                                    </button>
                                </form>
                            ) : (
                                <Link href="/login" className={primary}>
                                    Sign in to respond
                                </Link>
                            )}
                        </section>
                    )}
                    {item.status !== "open" && (
                        <p role="status" className="mt-8 rounded-xl bg-muted p-4">
                            This report is{" "}
                            {item.status === "returned"
                                ? "reunited. Thank you for helping!"
                                : "closed and no longer accepting responses."}
                        </p>
                    )}
                </div>
            </div>
            {(owner || claims.length > 0) && (
                <section className="mt-12">
                    <h2 className="mb-5 text-2xl font-bold">
                        {owner ? "Responses to your report" : "Your response"}
                    </h2>
                    {!claims.length && (
                        <p className="rounded-2xl border border-dashed border-input p-8 text-muted-foreground">
                            No responses yet. Check back here to review claims and arrange a
                            handover.
                        </p>
                    )}
                    <div className="grid gap-4 md:grid-cols-2">
                        {claims.map((claim) => (
                            <article
                                key={claim.id}
                                className="rounded-2xl border border-border bg-card p-6"
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <h3 className="font-bold">{claim.user.name}</h3>
                                    <span className="rounded-full bg-muted px-3 py-1 text-sm capitalize">
                                        {claim.status}
                                    </span>
                                </div>
                                <p className="my-4 whitespace-pre-wrap leading-relaxed">
                                    {claim.proof}
                                </p>
                                <p className="break-words text-sm text-primary">
                                    Contact: {claim.contact}
                                </p>
                                {owner && claim.status === "pending" && item.status === "open" && (
                                    <div className="mt-5 flex gap-3">
                                        <button
                                            disabled={busy}
                                            onClick={() => review(claim, "approved")}
                                            className={primary}
                                        >
                                            Approve & mark reunited
                                        </button>
                                        <button
                                            disabled={busy}
                                            onClick={() => review(claim, "rejected")}
                                            className={secondary}
                                        >
                                            Decline
                                        </button>
                                    </div>
                                )}
                                {!owner && claim.status === "pending" && (
                                    <p className="mt-4 text-sm text-muted-foreground">
                                        Awaiting review by the report owner.
                                    </p>
                                )}
                            </article>
                        ))}
                    </div>
                </section>
            )}
        </Shell>
    );
}
