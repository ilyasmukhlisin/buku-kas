<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Support\AccountTypes;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AccountController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $scope = $request->query('scope') === 'learn' ? 'learn' : 'app';
        $filterScope = function ($query) use ($scope): void {
            $query->whereHas('entry', function ($entryQuery) use ($scope): void {
                if ($scope === 'learn') {
                    $entryQuery->whereNotNull('lesson_slug');
                } else {
                    $entryQuery->whereNull('lesson_slug');
                }
            });
        };

        $accounts = $request->user()->accounts()
            ->withSum(['lines as total_debit' => $filterScope], 'debit')
            ->withSum(['lines as total_credit' => $filterScope], 'credit')
            ->orderBy('code')
            ->get()
            ->map(fn (Account $account) => $this->format($account));

        return response()->json(['accounts' => $accounts]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validateAccount($request);
        $account = $request->user()->accounts()->create($data);

        return response()->json(['account' => $this->format($account)], 201);
    }

    public function update(Request $request, Account $account): JsonResponse
    {
        $this->authorizeOwner($request, $account);
        $data = $this->validateAccount($request, $account);
        $account->update($data);

        return response()->json(['account' => $this->format($account)]);
    }

    public function destroy(Request $request, Account $account): JsonResponse
    {
        $this->authorizeOwner($request, $account);

        if ($account->lines()->exists()) {
            return response()->json([
                'message' => 'Akun dipakai di jurnal. Hapus jurnalnya dulu.',
            ], 422);
        }

        $account->delete();

        return response()->json(['message' => 'Akun dihapus.']);
    }

    /**
     * @return array{code: string, name: string, type: string}
     */
    private function validateAccount(Request $request, ?Account $account = null): array
    {
        return $request->validate([
            'code' => [
                'required', 'string', 'max:20',
                Rule::unique('accounts', 'code')
                    ->where('user_id', $request->user()->id)
                    ->ignore($account?->id),
            ],
            'name' => ['required', 'string', 'max:120'],
            'type' => ['required', 'string', Rule::in(array_keys(AccountTypes::TYPES))],
        ]);
    }

    private function authorizeOwner(Request $request, Account $account): void
    {
        abort_unless($account->user_id === $request->user()->id, 404);
    }

    private function format(Account $account): array
    {
        return [
            'id' => $account->id,
            'code' => $account->code,
            'name' => $account->name,
            'type' => $account->type,
            'type_label' => AccountTypes::TYPES[$account->type]['label'] ?? $account->type,
            'category' => AccountTypes::TYPES[$account->type]['category'] ?? 'Lainnya',
            'report' => AccountTypes::TYPES[$account->type]['report'] ?? 'Lainnya',
            'normal' => AccountTypes::normal($account->type),
            'total_debit' => (float) ($account->total_debit ?? 0),
            'total_credit' => (float) ($account->total_credit ?? 0),
        ];
    }
}
