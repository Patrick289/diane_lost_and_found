<?php

namespace Tests\Feature;

use App\Models\Claim;
use App\Models\Item;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class LostAndFoundTest extends TestCase
{
    use RefreshDatabase;

    private function data(): array
    {
        return ['title' => 'Blue backpack', 'type' => 'found', 'category' => 'Bags & wallets',
            'description' => 'A blue backpack found near the library entrance.',
            'location' => 'Main library', 'occurred_on' => now()->toDateString()];
    }

    private function item(User $owner): Item
    {
        return Item::create([...$this->data(), 'user_id' => $owner->id]);
    }

    public function test_public_board_supports_search_and_filters(): void
    {
        $this->item(User::factory()->create());
        $this->get('/items?q=library&type=found')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('find-it/index')->has('items.data', 1)->where('stats.found', 1));
        $this->get('/items?q=wallet')->assertInertia(fn (Assert $page) => $page->has('items.data', 0));
        $this->get('/')->assertOk();
    }

    public function test_authenticated_user_can_create_and_edit_a_report_with_photo(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();
        $this->actingAs($user)->post('/items', [...$this->data(), 'photo' => UploadedFile::fake()->image('bag.jpg')])->assertRedirect();
        $item = Item::firstOrFail();
        Storage::disk('public')->assertExists($item->photo_path);
        $this->assertSame($user->id, $item->user_id);
        $this->put("/items/{$item->id}", [...$this->data(), 'title' => 'Updated backpack'])->assertRedirect();
        $this->assertDatabaseHas('items', ['id' => $item->id, 'title' => 'Updated backpack']);
    }

    public function test_guests_and_other_users_cannot_manage_reports(): void
    {
        $item = $this->item(User::factory()->create());
        $this->post('/items', $this->data())->assertRedirect('/login');
        $this->actingAs(User::factory()->create())->put("/items/{$item->id}", $this->data())->assertForbidden();
        $this->patch("/items/{$item->id}/status", ['status' => 'returned'])->assertForbidden();
        $this->get("/items/{$item->id}/edit")->assertForbidden();
    }

    public function test_reports_validate_dates_categories_and_descriptions(): void
    {
        $this->actingAs(User::factory()->create())->post('/items', [...$this->data(),
            'occurred_on' => now()->addDays(2)->toDateString(), 'category' => 'invalid', 'description' => 'short'])
            ->assertSessionHasErrors(['occurred_on', 'category', 'description']);
        $this->assertDatabaseCount('items', 0);
    }

    public function test_claims_are_private_and_cannot_be_duplicated_or_self_submitted(): void
    {
        $owner = User::factory()->create();
        $claimant = User::factory()->create();
        $item = $this->item($owner);
        $data = ['proof' => 'My name is written inside the front pocket.', 'contact' => 'claimant@example.com'];
        $this->actingAs($owner)->post("/items/{$item->id}/claims", $data)->assertForbidden();
        $this->actingAs($claimant)->post("/items/{$item->id}/claims", $data)->assertRedirect();
        $this->post("/items/{$item->id}/claims", $data)->assertSessionHasErrors('proof');
        $this->get("/items/{$item->id}")->assertInertia(fn (Assert $page) => $page->has('claims', 1));
        $this->actingAs(User::factory()->create())->get("/items/{$item->id}")->assertInertia(fn (Assert $page) => $page->has('claims', 0));
        $this->actingAs($owner)->get("/items/{$item->id}")->assertInertia(fn (Assert $page) => $page->has('claims', 1));
        $this->assertDatabaseCount('claims', 1);
    }

    public function test_only_owner_can_approve_and_approval_resolves_other_claims(): void
    {
        $owner = User::factory()->create();
        $item = $this->item($owner);
        $claimant = User::factory()->create();
        $first = Claim::create(['item_id' => $item->id, 'user_id' => $claimant->id, 'proof' => 'Identifying detail goes here.', 'contact' => '5551234']);
        $second = Claim::create(['item_id' => $item->id, 'user_id' => User::factory()->create()->id, 'proof' => 'Another identifying detail.', 'contact' => '5555678']);
        $this->actingAs($claimant)->patch("/items/{$item->id}/claims/{$first->id}", ['status' => 'approved'])->assertForbidden();
        $this->actingAs($owner)->patch("/items/{$item->id}/claims/{$first->id}", ['status' => 'approved'])->assertRedirect();
        $this->assertSame('returned', $item->fresh()->status);
        $this->assertSame('approved', $first->fresh()->status);
        $this->assertSame('rejected', $second->fresh()->status);
        $this->actingAs(User::factory()->create())->post("/items/{$item->id}/claims", ['proof' => 'Another identifying detail.', 'contact' => 'test@example.com'])->assertStatus(409);
    }

    public function test_closing_a_report_resolves_pending_claims(): void
    {
        $owner = User::factory()->create();
        $item = $this->item($owner);
        $claim = Claim::create(['item_id' => $item->id, 'user_id' => User::factory()->create()->id, 'proof' => 'Identifying detail goes here.', 'contact' => '5551234']);
        $this->actingAs($owner)->patch("/items/{$item->id}/status", ['status' => 'closed'])->assertRedirect();
        $this->assertSame('closed', $item->fresh()->status);
        $this->assertSame('rejected', $claim->fresh()->status);
    }
}
