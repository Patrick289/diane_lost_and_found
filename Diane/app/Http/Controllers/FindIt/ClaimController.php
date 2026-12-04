<?php

namespace App\Http\Controllers\FindIt;

use App\Http\Controllers\Controller;
use App\Models\Claim;
use App\Models\Item;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ClaimController extends Controller
{
    public function store(Request $request, Item $item)
    {
        abort_if($item->user_id === $request->user()->id, 403);
        $data = $request->validate([
            'proof' => ['required', 'string', 'min:20', 'max:3000'],
            'contact' => ['required', 'string', 'max:200'],
        ]);
        DB::transaction(function () use ($request, $item, $data) {
            $locked = Item::lockForUpdate()->findOrFail($item->id);
            abort_unless($locked->status === 'open', 409, 'This report is already closed.');
            if ($locked->claims()->where('user_id', $request->user()->id)->exists()) {
                throw ValidationException::withMessages(['proof' => 'You have already responded to this report.']);
            }
            $locked->claims()->create([...$data, 'user_id' => $request->user()->id]);
        });

        return back()->with('success', 'Your response has been sent to the report owner.');
    }

    public function update(Request $request, Item $item, Claim $claim)
    {
        abort_unless($item->user_id === $request->user()->id && $claim->item_id === $item->id, 403);
        $data = $request->validate(['status' => ['required', Rule::in(['approved', 'rejected'])]]);
        DB::transaction(function () use ($item, $claim, $data) {
            $locked = Item::lockForUpdate()->findOrFail($item->id);
            $lockedClaim = Claim::lockForUpdate()->findOrFail($claim->id);
            abort_unless($locked->status === 'open' && $lockedClaim->status === 'pending', 409, 'This response has already been resolved.');
            $lockedClaim->update($data);
            if ($data['status'] === 'approved') {
                $locked->update(['status' => 'returned']);
                $locked->claims()->where('id', '!=', $claim->id)->where('status', 'pending')->update(['status' => 'rejected']);
            }
        });

        return back()->with('success', 'Response reviewed.');
    }
}
