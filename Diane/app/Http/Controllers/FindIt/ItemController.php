<?php

namespace App\Http\Controllers\FindIt;

use App\Http\Controllers\Controller;
use App\Models\Item;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class ItemController extends Controller
{
    public function index(Request $request)
    {
        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:200'],
            'type' => ['nullable', Rule::in(['lost', 'found'])],
            'category' => ['nullable', Rule::in(Item::CATEGORIES)],
            'status' => ['nullable', Rule::in(['open', 'returned', 'closed'])],
            'mine' => ['nullable', 'boolean'],
            'responded' => ['nullable', 'boolean'],
        ]);
        if (($request->boolean('mine') || $request->boolean('responded')) && ! $request->user()) {
            return redirect()->guest(route('login'));
        }
        $items = Item::query()->with('user:id,name')
            ->when($filters['q'] ?? null, fn ($q, $search) => $q->where(fn ($q) => $q
                ->where('title', 'like', "%{$search}%")->orWhere('description', 'like', "%{$search}%")->orWhere('location', 'like', "%{$search}%")))
            ->when($filters['type'] ?? null, fn ($q, $value) => $q->where('type', $value))
            ->when($filters['category'] ?? null, fn ($q, $value) => $q->where('category', $value))
            ->when($filters['status'] ?? null, fn ($q, $value) => $q->where('status', $value))
            ->when($request->boolean('mine'), fn ($q) => $q->where('user_id', $request->user()->id))
            ->when($request->boolean('responded'), fn ($q) => $q->whereHas('claims', fn ($q) => $q->where('user_id', $request->user()->id)))
            ->latest()->paginate(12)->withQueryString();

        return Inertia::render('find-it/index', [
            'items' => $items, 'filters' => $filters, 'categories' => Item::CATEGORIES,
            'stats' => ['lost' => Item::where('type', 'lost')->where('status', 'open')->count(),
                'found' => Item::where('type', 'found')->where('status', 'open')->count(),
                'returned' => Item::where('status', 'returned')->count()],
        ]);
    }

    public function create()
    {
        return Inertia::render('find-it/form', ['categories' => Item::CATEGORIES]);
    }

    public function store(Request $request)
    {
        $data = $this->validated($request);
        unset($data['photo']);
        if ($request->hasFile('photo')) {
            $data['photo_path'] = $request->file('photo')->store('items', 'public');
        }
        $item = Item::create([...$data, 'user_id' => $request->user()->id]);

        return redirect()->route('items.show', $item)->with('success', 'Your report is live.');
    }

    public function show(Request $request, Item $item)
    {
        $item->load('user:id,name');

        return Inertia::render('find-it/show', [
            'item' => $item,
            'claims' => $item->claims()->with('user:id,name')
                ->when($item->user_id !== $request->user()?->id, fn ($q) => $q->where('user_id', $request->user()?->id ?? 0))
                ->latest()->get(),
        ]);
    }

    public function edit(Request $request, Item $item)
    {
        abort_unless($item->user_id === $request->user()->id, 403);

        return Inertia::render('find-it/form', ['item' => $item, 'categories' => Item::CATEGORIES]);
    }

    public function update(Request $request, Item $item)
    {
        abort_unless($item->user_id === $request->user()->id, 403);
        $data = $this->validated($request);
        unset($data['photo']);
        if ($request->hasFile('photo')) {
            $data['photo_path'] = $request->file('photo')->store('items', 'public');
        }
        $oldPhoto = $item->photo_path;
        $item->update($data);
        if (isset($data['photo_path']) && $oldPhoto) {
            Storage::disk('public')->delete($oldPhoto);
        }

        return redirect()->route('items.show', $item)->with('success', 'Report updated.');
    }

    public function close(Request $request, Item $item)
    {
        abort_unless($item->user_id === $request->user()->id, 403);
        $data = $request->validate(['status' => ['required', Rule::in(['closed', 'returned'])]]);
        DB::transaction(function () use ($item, $data) {
            $locked = Item::lockForUpdate()->findOrFail($item->id);
            abort_unless($locked->status === 'open', 409, 'This report is already closed.');
            $locked->update($data);
            $locked->claims()->where('status', 'pending')->update(['status' => 'rejected']);
        });

        return back()->with('success', 'Report status updated.');
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:120'],
            'type' => ['required', Rule::in(['lost', 'found'])],
            'category' => ['required', Rule::in(Item::CATEGORIES)],
            'description' => ['required', 'string', 'min:20', 'max:5000'],
            'location' => ['required', 'string', 'max:200'],
            'occurred_on' => ['required', 'date', 'before_or_equal:today'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);
    }
}
