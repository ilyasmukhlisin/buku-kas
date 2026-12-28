<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\CaseAccounts;
use App\Support\Lessons;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CaseStudyController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $case = $request->user()->caseStudy;

        return response()->json([
            'cafe_name' => $case?->cafe_name,
            'started_at' => $case?->started_at?->toIso8601String(),
        ]);
    }

    public function start(Request $request): JsonResponse
    {
        $data = $request->validate([
            'cafe_name' => ['required', 'string', 'max:80'],
        ], [
            'cafe_name.required' => 'Isi nama kafe dulu.',
            'cafe_name.max' => 'Nama kafe maksimal 80 karakter.',
        ]);

        $user = $request->user();

        $case = DB::transaction(function () use ($user, $data) {
            $case = $user->caseStudy()->firstOrNew([]);
            $case->cafe_name = trim($data['cafe_name']);
            $case->started_at ??= now();
            $case->save();

            CaseAccounts::ensureFor($user);

            return $case;
        });

        return response()->json([
            'cafe_name' => $case->cafe_name,
            'started_at' => $case->started_at?->toIso8601String(),
        ]);
    }

    public function recordJournal(Request $request, string $slug): JsonResponse
    {
        abort_unless(Lessons::exists($slug), 404);

        $data = $request->validate([
            'date' => ['required', 'date_format:Y-m-d'],
            'description' => ['nullable', 'string', 'max:255'],
            'lines' => ['required', 'array', 'min:2'],
            'lines.*.code' => ['required', 'string', 'max:20'],
            'lines.*.debit' => ['nullable', 'numeric', 'min:0', 'max:999999999999'],
            'lines.*.credit' => ['nullable', 'numeric', 'min:0', 'max:999999999999'],
        ], [
            'lines.min' => 'Jurnal butuh minimal dua baris.',
            'lines.*.code.required' => 'Pilih akun untuk setiap baris.',
        ]);

        $user = $request->user();

        $result = DB::transaction(function () use ($user, $slug, $data) {
            $existing = $user->journalEntries()->where('lesson_slug', $slug)->first();

            if ($existing) {
                $user->lessonProgress()->updateOrCreate(
                    ['lesson_slug' => $slug],
                    ['completed' => true],
                );

                return ['entry' => $existing, 'created' => false];
            }

            CaseAccounts::ensureFor($user);

            $codes = collect($data['lines'])->pluck('code')->unique()->values();
            $accounts = $user->accounts()->whereIn('code', $codes)->get()->keyBy('code');

            $lines = [];
            $totalDebit = 0.0;
            $totalCredit = 0.0;

            foreach ($data['lines'] as $index => $line) {
                $account = $accounts->get($line['code']);

                if (! $account) {
                    throw ValidationException::withMessages([
                        "lines.{$index}.code" => 'Akun tidak ditemukan.',
                    ]);
                }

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
                    'account_id' => $account->id,
                    'debit' => $debit,
                    'credit' => $credit,
                ];
            }

            if (abs($totalDebit - $totalCredit) > 0.005) {
                throw ValidationException::withMessages([
                    'lines' => 'Debit dan kredit harus seimbang.',
                ]);
            }

            $year = date('Y', strtotime($data['date']));
            $count = $user->journalEntries()
                ->whereNotNull('lesson_slug')
                ->where('number', 'like', "LR/{$year}/%")
                ->count();

            $entry = $user->journalEntries()->create([
                'number' => sprintf('LR/%s/%04d', $year, $count + 1),
                'date' => $data['date'],
                'reference' => null,
                'description' => $data['description'] ?? null,
                'question' => null,
                'lesson_slug' => $slug,
            ]);

            $entry->lines()->createMany($lines);

            $user->lessonProgress()->updateOrCreate(
                ['lesson_slug' => $slug],
                ['completed' => true],
            );

            return ['entry' => $entry, 'created' => true];
        });

        $entry = $result['entry'];

        return response()->json([
            'entry' => [
                'id' => $entry->id,
                'number' => $entry->number,
                'date' => $entry->date?->format('Y-m-d'),
                'description' => $entry->description,
            ],
            'lesson_slug' => $slug,
            'completed' => true,
            'already_recorded' => ! $result['created'],
        ], $result['created'] ? 201 : 200);
    }
}
