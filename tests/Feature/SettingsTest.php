<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SettingsTest extends TestCase
{
    use RefreshDatabase;

    public function test_register_returns_user_with_pending_onboarding_and_seeded_accounts(): void
    {
        $this->postJson('/api/register', [
            'name' => 'New User',
            'email' => 'new@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])
            ->assertCreated()
            ->assertJsonPath('user.onboarding_completed', false)
            ->assertJsonPath('user.education_mode', false);

        $this->assertDatabaseCount('accounts', 18);
    }

    public function test_update_can_toggle_education_mode_without_changing_onboarding(): void
    {
        $user = User::factory()->create([
            'education_mode' => false,
            'onboarding_completed' => false,
        ]);
        Sanctum::actingAs($user);

        $this->putJson('/api/settings', ['education_mode' => true])
            ->assertOk()
            ->assertJson([
                'education_mode' => true,
                'onboarding_completed' => false,
            ]);

        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'education_mode' => true,
            'onboarding_completed' => false,
        ]);
    }

    public function test_update_can_complete_onboarding_without_changing_education_mode(): void
    {
        $user = User::factory()->create([
            'education_mode' => true,
            'onboarding_completed' => false,
        ]);
        Sanctum::actingAs($user);

        $this->putJson('/api/settings', ['onboarding_completed' => true])
            ->assertOk()
            ->assertJson([
                'education_mode' => true,
                'onboarding_completed' => true,
            ]);

        $this->getJson('/api/settings')
            ->assertOk()
            ->assertJson([
                'education_mode' => true,
                'onboarding_completed' => true,
            ]);
    }

    public function test_update_requires_at_least_one_setting(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->putJson('/api/settings', [])->assertUnprocessable();
        $this->putJson('/api/settings', ['education_mode' => 'yes'])->assertUnprocessable();
    }

    public function test_guest_cannot_access_settings(): void
    {
        $this->getJson('/api/settings')->assertUnauthorized();
        $this->putJson('/api/settings', ['onboarding_completed' => true])->assertUnauthorized();
    }
}
