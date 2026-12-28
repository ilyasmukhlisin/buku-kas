<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\JournalEntry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class JournalEntryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $scope = $request->query('scope') === 'learn' ? 'learn' : 'app';

        $entries = $request->user()->journalEntries()
            ->when(
                $scope === 'learn',
                fn ($q) => $q->whereNotNull('lesson_slug'),
                fn ($q) => $q->whereNull('lesson_slug'),
            )
            ->with('lines.account')
            ->orderByDesc('date')
            ->orderByDesc('id')
            ->get()
            ->map(fn (JournalEntry $entry) => $this->format($entry));

        return response()->json(['entries' => $entries]);
    }

    public function show(Request $request, JournalEntry $entry): JsonResponse
    {
        $this->authorizeOwner($request, $entry);
        $entry->load('lines.account');

        return response()->json(['entry' => $this->format($entry)]);
    }

    public function store(Request $request): JsonResponse
    {
        [$data, $lines] = $this->validateEntry($request);

        $entry = DB::transaction(function () use ($request, $data, $lines) {
            $year = date('Y', strtotime($data['date']));
            $count = $request->user()->journalEntries()
                ->whereNull('lesson_slug')
                ->where('number', 'like', "JU/{$year}/%")
                ->count();

            $entry = $request->user()->journalEntries()->create([
                ...$data,
                'number' => sprintf('JU/%s/%04d', $year, $count + 1),
            ]);

            $entry->lines()->createMany($lines);

            return $entry;
        });

        $entry->load('lines.account');

        return response()->json(['entry' => $this->format($entry)], 201);
    }

    public function update(Request $request, JournalEntry $entry): JsonResponse
    {
        $this->authorizeOwner($request, $entry);
        [$data, $lines] = $this->validateEntry($request);

        DB::transaction(function () use ($entry, $data, $lines) {
            $entry->update($data);
            $entry->lines()->delete();
            $entry->lines()->createMany($lines);
        });

        $entry->load('lines.account');

        return response()->json(['entry' => $this->format($entry)]);
    }

    public function destroy(Request $request, JournalEntry $entry): JsonResponse
    {
        $this->authorizeOwner($request, $entry);
        $entry->delete();

        return response()->json(['message' => 'Jurnal dihapus.']);
    }

    /**
     * @return array{0: array{date: string, reference: ?string, description: ?string, question: ?string}, 1: array<int, array{account_id: int, debit: float, credit: float}>}
     */
    private function validateEntry(Request $request): array
    {
        $data = $request->validate([
            'date' => ['required', 'date_format:Y-m-d'],
            'reference' => ['nullable', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:255'],
            'question' => ['nullable', 'string', 'max:5000'],
            'lines' => ['required', 'array', 'min:2'],
            'lines.*.account_id' => [
                'required', 'integer',
                Rule::exists('accounts', 'id')->where('user_id', $request->user()->id),
            ],
            'lines.*.debit' => ['nullable', 'numeric', 'min:0', 'max:999999999999'],
            'lines.*.credit' => ['nullable', 'numeric', 'min:0', 'max:999999999999'],
        ], [
            'lines.min' => 'Jurnal butuh minimal dua baris.',
            'lines.*.account_id.required' => 'Pilih akun untuk setiap baris.',
            'lines.*.account_id.exists' => 'Akun tidak ditemukan.',
        ]);

        $lines = [];
        $totalDebit = 0.0;
        $totalCredit = 0.0;

        foreach ($data['lines'] as $index => $line) {
            $debit = round((float) ($line['debit'] ?? 0), 2);
            $credit = round((float) ($line['credit'] ?? 0), 2);

            if ($debit > 0 && $credit > 0) {
                throw ValidationException::withMessages([
                    "lines.{$index}.debit" => 'Satu baris hanya boleh berisi debit atau kredit.',
                ]);
            }

            if ($debit <= 0 && $credit <= 0) {
                throw ValidationException::withMessages([
                    "lines.{$index}.debit" => 'Isi debit atau kredit.',
                ]);
            }

            $totalDebit += $debit;
            $totalCredit += $credit;

            $lines[] = [
                'account_id' => (int) $line['account_id'],
                'debit' => $debit,
                'credit' => $credit,
            ];
        }

        if (abs($totalDebit - $totalCredit) > 0.005) {
            throw ValidationException::withMessages([
                'lines' => 'Debit dan kredit harus seimbang.',
            ]);
        }

        return [[
            'date' => $data['date'],
            'reference' => $data['reference'] ?? null,
            'description' => $data['description'] ?? null,
            'question' => $data['question'] ?? null,
        ], $lines];
    }

    private function authorizeOwner(Request $request, JournalEntry $entry): void
    {
        abort_unless($entry->user_id === $request->user()->id, 404);
    }

    private function format(JournalEntry $entry): array
    {
        // Load accounts for fresh lines after createMany.
        $entry->loadMissing('lines.account');

        return [
            'id' => $entry->id,
            'number' => $entry->number,
            'date' => $entry->date?->format('Y-m-d'),
            'reference' => $entry->reference,
            'lesson_slug' => $entry->lesson_slug,
            'description' => $entry->description,
            'question' => $entry->question,
            'created_at' => $entry->created_at?->toIso8601String(),
            'updated_at' => $entry->updated_at?->toIso8601String(),
            'total_debit' => round((float) $entry->lines->sum('debit'), 2),
            'total_credit' => round((float) $entry->lines->sum('credit'), 2),
            'lines' => $entry->lines->map(fn ($line) => [
                'id' => $line->id,
                'account_id' => $line->account_id,
                'account' => $line->account ? [
                    'id' => $line->account->id,
                    'code' => $line->account->code,
                    'name' => $line->account->name,
                ] : null,
                'debit' => (float) $line->debit,
                'credit' => (float) $line->credit,
            ])->values(),
        ];
    }
}
