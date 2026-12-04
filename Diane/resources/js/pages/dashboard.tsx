import { Head } from "@inertiajs/react";
import { useState } from "react";
import PendingInvitationsModal from "@/components/pending-invitations-modal";
import { dashboard } from "@/routes";
import type { DashboardInvitation } from "@/types";

type Props = {
    pendingInvitations?: DashboardInvitation[];
};

export default function Dashboard({ pendingInvitations = [] }: Props) {
    const [showInvitations, setShowInvitations] = useState(pendingInvitations.length > 0);

    return (
        <>
            <Head title="Dashboard" />
            <PendingInvitationsModal
                invitations={pendingInvitations}
                open={pendingInvitations.length > 0 && showInvitations}
                onOpenChange={setShowInvitations}
            />
            <div className="p-8">
                <h1 className="text-3xl font-bold">Welcome to FoundIt</h1>
                <p className="mt-3 text-muted-foreground">
                    Find what you lost, help someone else, and manage your reports.
                </p>
                <div className="mt-6 flex flex-wrap gap-4">
                    <a
                        href="/items"
                        className="rounded-xl border border-primary bg-primary px-5 py-3 font-semibold text-primary-foreground hover:bg-primary/90"
                    >
                        Browse lost & found
                    </a>
                    <a href="/items/create" className="rounded-xl border px-5 py-3">
                        Report an item
                    </a>
                    <a href="/items?mine=1" className="rounded-xl border px-5 py-3">
                        My reports
                    </a>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = (props: { currentTeam?: { slug: string } | null }) => ({
    breadcrumbs: [
        {
            title: "Dashboard",
            href: props.currentTeam ? dashboard(props.currentTeam.slug) : "/",
        },
    ],
});
