<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('title', 120);
            $table->string('type', 10)->index();
            $table->string('category', 40)->index();
            $table->text('description');
            $table->string('location', 200);
            $table->date('occurred_on');
            $table->string('photo_path')->nullable();
            $table->string('status', 20)->default('open')->index();
            $table->timestamps();
        });
        Schema::create('claims', function (Blueprint $table) {
            $table->id();
            $table->foreignId('item_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->text('proof');
            $table->string('contact', 200);
            $table->string('status', 20)->default('pending');
            $table->timestamps();
            $table->unique(['item_id', 'user_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('claims');
        Schema::dropIfExists('items');
    }
};
