<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Item extends Model
{
    public const CATEGORIES = ['Electronics', 'Bags & wallets', 'Keys', 'Documents & IDs', 'Clothing', 'Jewelry', 'Pets', 'Other'];

    protected $fillable = ['user_id', 'title', 'type', 'category', 'description', 'location', 'occurred_on', 'photo_path', 'status'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function claims(): HasMany
    {
        return $this->hasMany(Claim::class);
    }
}
