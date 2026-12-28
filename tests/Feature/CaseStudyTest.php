<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\Lessons;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CaseStudyTest extends TestCase
{
    use RefreshDatabase;

    public function test_lessons_are_loaded_from_numbered_json_files(): void
    {
        $slugs = Lessons::slugs();

        $this->assertNotEmpty($slugs);
        $this->assertContains('persamaan-dasar', $slugs);
        $this->assertContains('penjualan-tunai', $slugs);
        $this->assertTrue(Lessons::exists('persamaan-dasar'));
        $this->assertFalse(Lessons::exists('tidak-ada'));
    }

    public function test_user_can_start_cafe_case_study(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->getJson('/api/case')
            ->assertOk()
            ->assertJson(['cafe_name' => null, 'started_at' => null]);

        $this->postJson('/api/case/start', ['cafe_name' => 'Kafe Senja'])
            ->assertOk()
            ->assertJsonPath('cafe_name', 'Kafe Senja');

        $this->assertDatabaseHas('case_studies', [
            'user_id' => $user->id,
            'cafe_name' => 'Kafe Senja',
        ]);
    }

    public function test_recording_mission_journal_is_balanced_and_idempotent(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->postJson('/api/case/start', ['cafe_name' => 'Kafe Pagi'])->assertOk();

        // Unbalanced entry is rejected
        $this->postJson('/api/case/missions/persamaan-dasar/journal', [
            'date' => '2027-01-01',
            'description' => 'Setoran modal awal',
            'lines' => [
                ['code' => '110000', 'debit' => 50000000, 'credit' => 0],
                ['code' => '310000', 'debit' => 0, 'credit' => 10000000],
            ],
        ])->assertUnprocessable();

        // Balanced entry succeeds and marks lesson completed
        $this->postJson('/api/case/missions/persamaan-dasar/journal', [
            'date' => '2027-01-01',
            'description' => 'Setoran modal awal Kafe Pagi',
            'lines' => [
                ['code' => '110000', 'debit' => 50000000, 'credit' => 0],
                ['code' => '310000', 'debit' => 0, 'credit' => 50000000],
            ],
        ])
            ->assertCreated()
            ->assertJsonPath('completed', true)
            ->assertJsonPath('already_recorded', false);

        // Second submission is idempotent
        $this->postJson('/api/case/missions/persamaan-dasar/journal', [
            'date' => '2027-01-01',
            'description' => 'Setoran modal awal Kafe Pagi',
            'lines' => [
                ['code' => '110000', 'debit' => 50000000, 'credit' => 0],
                ['code' => '310000', 'debit' => 0, 'credit' => 50000000],
            ],
        ])
            ->assertOk()
            ->assertJsonPath('completed', true)
            ->assertJsonPath('already_recorded', true);

        $this->assertDatabaseHas('lesson_progress', [
            'user_id' => $user->id,
            'lesson_slug' => 'persamaan-dasar',
            'completed' => true,
        ]);
        $this->assertDatabaseCount('journal_entries', 1);

        // Learn entry appears in learn scope, not in app scope
        $this->getJson('/api/journal-entries?scope=learn')
            ->assertOk()
            ->assertJsonCount(1, 'entries');

        $this->getJson('/api/journal-entries?scope=app')
            ->assertOk()
            ->assertJsonCount(0, 'entries');

        $this->getJson('/api/dashboard?scope=learn')
            ->assertOk()
            ->assertJsonPath('entry_count', 1)
            ->assertJsonPath('cash_bank', 50000000);

        $this->getJson('/api/dashboard?scope=app')
            ->assertOk()
            ->assertJsonPath('entry_count', 0)
            ->assertJsonPath('cash_bank', 0);
    }
}
