import { Link, useForm, usePage } from "@inertiajs/react";
import { useState } from "react";
import { Camera, Info } from "lucide-react";
import { Shell, field, primary, secondary, ErrorText } from "./shared";
import type { Item } from "./shared";

export default function ReportForm({ item, categories }: { item?: Item; categories: string[] }) {
    const { url } = usePage();
    const form = useForm({
        title: item?.title ?? "",
        type:
            item?.type ??
            (new URLSearchParams(url.split("?")[1] ?? "").get("type") === "found"
                ? "found"
                : "lost"),
        category: item?.category ?? "",
        description: item?.description ?? "",
        location: item?.location ?? "",
        occurred_on: item?.occurred_on ?? "",
        photo: null as File | null,
        _method: item ? "put" : "post",
    });
    const [preview, setPreview] = useState<string | null>(
        item?.photo_path ? `/storage/${item.photo_path}` : null,
    );
    const [photoError, setPhotoError] = useState("");
    const today = new Date();
    const maxDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    return (
        <Shell title={item ? "Edit report" : "Report an item"}>
            <div className="mx-auto max-w-3xl">
                <Link
                    href={item ? `/items/${item.id}` : "/items"}
                    className="text-sm font-semibold text-primary"
                >
                    Back to {item ? "report" : "board"}
                </Link>
                <h1 className="mt-5 text-3xl font-bold">
                    {item ? "Update your report" : "Every reunion starts with a report."}
                </h1>
                <p className="mt-3 mb-8 text-muted-foreground">
                    Share a few details to help the right person recognize the item.
                </p>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.post(item ? `/items/${item.id}` : "/items", { forceFormData: true });
                    }}
                    className="space-y-6 rounded-2xl border border-border bg-card p-6 md:p-8"
                >
                    <fieldset>
                        <legend className="mb-3 font-semibold">What happened?</legend>
                        <div className="grid grid-cols-2 gap-3">
                            {(["lost", "found"] as const).map((type) => (
                                <label
                                    key={type}
                                    className={`cursor-pointer rounded-xl border p-4 ${form.data.type === type ? "border-ring bg-accent text-secondary-foreground" : "border-border"}`}
                                >
                                    <input
                                        type="radio"
                                        name="type"
                                        value={type}
                                        checked={form.data.type === type}
                                        onChange={() => form.setData("type", type)}
                                        className="mr-2 accent-primary"
                                    />
                                    I {type} something
                                </label>
                            ))}
                        </div>
                        <ErrorText message={form.errors.type} />
                    </fieldset>
                    <label className="block space-y-2">
                        <span className="font-semibold">Item title</span>
                        <input
                            required
                            maxLength={120}
                            placeholder="e.g. Black leather wallet"
                            className={field}
                            value={form.data.title}
                            onChange={(e) => form.setData("title", e.target.value)}
                        />
                        <ErrorText message={form.errors.title} />
                    </label>
                    <div className="grid gap-6 sm:grid-cols-2">
                        <label className="block space-y-2">
                            <span className="font-semibold">Category</span>
                            <select
                                required
                                className={field}
                                value={form.data.category}
                                onChange={(e) => form.setData("category", e.target.value)}
                            >
                                <option value="">Select a category</option>
                                {categories.map((c) => (
                                    <option key={c}>{c}</option>
                                ))}
                            </select>
                            <ErrorText message={form.errors.category} />
                        </label>
                        <label className="block space-y-2">
                            <span className="font-semibold">Date {form.data.type}</span>
                            <input
                                type="date"
                                required
                                max={maxDate}
                                className={field}
                                value={form.data.occurred_on}
                                onChange={(e) => form.setData("occurred_on", e.target.value)}
                            />
                            <ErrorText message={form.errors.occurred_on} />
                        </label>
                    </div>
                    <label className="block space-y-2">
                        <span className="font-semibold">Location</span>
                        <input
                            required
                            maxLength={200}
                            placeholder="e.g. Main library, second floor"
                            className={field}
                            value={form.data.location}
                            onChange={(e) => form.setData("location", e.target.value)}
                        />
                        <ErrorText message={form.errors.location} />
                    </label>
                    <label className="block space-y-2">
                        <span className="font-semibold">Description</span>
                        <textarea
                            required
                            minLength={20}
                            maxLength={5000}
                            rows={5}
                            placeholder="Describe the color, brand, and where it was last seen. Keep a unique detail private to verify ownership."
                            className={field}
                            value={form.data.description}
                            onChange={(e) => form.setData("description", e.target.value)}
                        />
                        <ErrorText message={form.errors.description} />
                    </label>
                    <label className="block space-y-3">
                        <span className="flex items-center gap-2 font-semibold">
                            <Camera size={20} />
                            Photo <span className="font-normal text-muted-foreground">(optional)</span>
                        </span>
                        {preview && (
                            <img
                                src={preview}
                                alt="Item preview"
                                className="h-48 rounded-xl object-contain"
                            />
                        )}
                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className={field}
                            onChange={(e) => {
                                const file = e.target.files?.[0] ?? null;
                                if (file && file.size > 5 * 1024 * 1024) {
                                    setPhotoError("Choose an image smaller than 5 MB.");
                                    e.target.value = "";
                                    return;
                                }
                                setPhotoError("");
                                form.setData("photo", file);
                                setPreview(file ? URL.createObjectURL(file) : null);
                            }}
                        />
                        <p className="text-sm text-muted-foreground">
                            JPG, PNG, or WebP. Up to 5 MB. Avoid showing personal information.
                        </p>
                        <ErrorText message={photoError || form.errors.photo} />
                    </label>
                    <div className="flex gap-3 rounded-xl bg-accent p-4 text-sm leading-relaxed text-secondary-foreground">
                        <Info className="shrink-0" size={20} />
                        Your report is public. Contact details and proof shared in responses are
                        visible only to you and the responder.
                    </div>
                    {form.progress && <p role="status">Uploading: {form.progress.percentage}%</p>}
                    <div className="flex gap-3">
                        <button disabled={form.processing || !!photoError} className={primary}>
                            {form.processing ? "Saving…" : item ? "Save changes" : "Publish report"}
                        </button>
                        <Link href={item ? `/items/${item.id}` : "/items"} className={secondary}>
                            Cancel
                        </Link>
                    </div>
                </form>
            </div>
        </Shell>
    );
}
