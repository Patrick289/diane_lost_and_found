<?php

namespace Tests\Feature\Settings;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UnverifiedSettingsAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_unverified_users_can_open_settings_pages(): void
    {
        $user = User::factory()->unverified()->create();

        $this->actingAs($user)->withSession(['auth.password_confirmed_at' => time()]);

        foreach (['security.edit', 'teams.index', 'appearance.edit'] as $route) {
            $this->get(route($route))->assertOk();
        }
    }

    public function test_security_still_requires_password_confirmation(): void
    {
        $this->actingAs(User::factory()->unverified()->create())
            ->get(route('security.edit'))
            ->assertRedirect(route('password.confirm'));
    }

    public function test_settings_still_require_login(): void
    {
        foreach (['security.edit', 'teams.index', 'appearance.edit'] as $route) {
            $this->get(route($route))->assertRedirect(route('login'));
        }
    }

    public function test_unverified_users_cannot_manage_another_users_team(): void
    {
        $user = User::factory()->unverified()->create();
        $other = User::factory()->create();

        $this->actingAs($user)
            ->get(route('teams.edit', ['team' => $other->currentTeam->slug]))
            ->assertForbidden();
    }
}
