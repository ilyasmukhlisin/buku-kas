<?php

namespace Tests\Feature;

use App\Models\LessonProgress;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class LessonProgressTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_mark_and_unmark_lesson_progress(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->getJson('/api/lessons/progress')
            ->assertOk()
            ->assertExactJson(['completed' => []]);

        $this->putJson('/api/lessons/persamaan-dasar', ['completed' => true])
            ->assertOk()
            ->assertJson(['lesson_slug' => 'persamaan-dasar', 'completed' => true]);

        $this->assertDatabaseHas('lesson_progress', [
            'user_id' => $user->id,
            'lesson_slug' => 'persamaan-dasar',
            'completed' => true,
        ]);

        $this->getJson('/api/lessons/progress')
            ->assertOk()
            ->assertExactJson(['completed' => ['persamaan-dasar']]);

        $this->putJson('/api/lessons/persamaan-dasar', ['completed' => false])
            ->assertOk()
            ->assertJson(['lesson_slug' => 'persamaan-dasar', 'completed' => false]);

        $this->getJson('/api/lessons/progress')
            ->assertOk()
            ->assertExactJson(['completed' => []]);
    }

    public function test_unknown_lesson_returns_not_found(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->putJson('/api/lessons/tidak-ada', ['completed' => true])->assertNotFound();
    }

    public function test_update_requires_completed_boolean(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->putJson('/api/lessons/persamaan-dasar', [])->assertUnprocessable();
        $this->putJson('/api/lessons/persamaan-dasar', ['completed' => 'yes'])->assertUnprocessable();
    }

    public function test_progress_is_scoped_per_user(): void
    {
        $first = User::factory()->create();
        $second = User::factory()->create();

        LessonProgress::create([
            'user_id' => $first->id,
            'lesson_slug' => 'persamaan-dasar',
            'completed' => true,
        ]);

        Sanctum::actingAs($second);

        $this->getJson('/api/lessons/progress')
            ->assertOk()
            ->assertExactJson(['completed' => []]);
    }

    public function test_guest_cannot_access_lesson_progress(): void
    {
        $this->getJson('/api/lessons/progress')->assertUnauthorized();
        $this->putJson('/api/lessons/persamaan-dasar', ['completed' => true])->assertUnauthorized();
    }
}
