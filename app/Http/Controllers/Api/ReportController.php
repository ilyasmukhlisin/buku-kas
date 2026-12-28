<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Support\AccountTypes;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class ReportController extends Controller
{
    private const ASSET_TYPES = [
        'asset_receivable', 'asset_cash', 'asset_current',
        'asset_non_current', 'asset_prepayments', 'asset_fixed',
    ];

    private const LIABILITY_TYPES = [
        'liability_payable', 'liability_credit_card',
        'liability_current', 'liability_non_current',
    ];

    private const EQUITY_TYPES = ['equity', 'equity_unaffected', 'equity_retained'];

    private const INCOME_TYPES = ['income', 'income_other'];

    private const EXPENSE_TYPES = ['expense', 'expense_depreciation', 'expense_direct_cost', 'expense_other'];

    private const EXPENSE_REPORT_TYPES = ['expense', 'expense_depreciation', 'expense_direct_cost', 'expense_other'];

    private const BALANCE_TYPES = [
        'asset_receivable', 'asset_cash', 'asset_current', 'asset_non_current',
        'asset_prepayments', 'asset_fixed', 'liability_payable', 'liability_credit_card',
        'liability_current', 'liability_non_current', 'equity', 'equity_unaffected', 'equity_retained',
    ];

    public function meta(): JsonResponse
    {
        $types = [];
        foreach (AccountTypes::TYPES as $value => $meta) {
            $types[] = ['value' => $value, ...$meta];
        }

        return response()->json(['account_types' => $types]);
    }

    public function dashboard(Request $request): JsonResponse
    {
        $userId = $request->user()->id;
        $scope = $this->resolveScope($request);

        $scopedEntries = $request->user()->journalEntries()
            ->when(
                $scope === 'learn',
                fn ($q) => $q->whereNotNull('lesson_slug'),
                fn ($q) => $q->whereNull('lesson_slug'),
            );

        $latestDate = $scope === 'learn'
            ? ((clone $scopedEntries)->max('date') ?: '2027-01-31')
            : date('Y-m-d');

        $asOf = $scope === 'learn' ? $latestDate : date('Y-m-d');
        $monthStart = date('Y-m-01', strtotime($asOf));
        $monthEnd = date('Y-m-t', strtotime($asOf));

        $raw = fn (array $types, ?string $from = null, ?string $to = null) => $this->sums($userId, $types, $from, $to, $scope)
            ->sum(fn ($row) => round((float) $row->debit - (float) $row->credit, 2));

        $income = $this->sums($userId, self::INCOME_TYPES, $monthStart, $monthEnd, $scope)
            ->sum(fn ($row) => round((float) $row->credit - (float) $row->debit, 2));
        $expense = $this->sums($userId, self::EXPENSE_TYPES, $monthStart, $monthEnd, $scope)
            ->sum(fn ($row) => round((float) $row->debit - (float) $row->credit, 2));

        $entries = (clone $scopedEntries)
            ->with('lines.account')
            ->orderByDesc('date')
            ->orderByDesc('id')
            ->limit(5)
            ->get()
            ->map(fn ($entry) => [
                'id' => $entry->id,
                'number' => $entry->number,
                'date' => $entry->date?->format('Y-m-d'),
                'reference' => $entry->reference,
                'description' => $entry->description,
                'total' => round((float) $entry->lines->sum('debit'), 2),
                'lines' => $entry->lines->map(fn ($line) => [
                    'id' => $line->id,
                    'account_code' => $line->account?->code,
                    'account_name' => $line->account?->name,
                    'debit' => (float) $line->debit,
                    'credit' => (float) $line->credit,
                ])->values(),
            ]);

        return response()->json([
            'as_of' => $asOf,
            'month_start' => $monthStart,
            'month_end' => $monthEnd,
            'cash_bank' => round($raw(['asset_cash'], null, $asOf), 2),
            'total_assets' => round($raw(self::ASSET_TYPES, null, $asOf), 2),
            'receivable' => round($raw(['asset_receivable'], null, $asOf), 2),
            'payable' => round(-$raw(['liability_payable'], null, $asOf), 2),
            'income_month' => round($income, 2),
            'expense_month' => round($expense, 2),
            'net_profit_month' => round($income - $expense, 2),
            'entry_count' => (clone $scopedEntries)->count(),
            'account_count' => $request->user()->accounts()->count(),
            'recent_entries' => $entries,
        ]);
    }

    public function trialBalance(Request $request): JsonResponse
    {
        [$from, $to] = $this->validateRange($request);
        $userId = $request->user()->id;
        $scope = $this->resolveScope($request);

        $rows = $this->sums($userId, null, $from, $to, $scope)
            ->map(function ($row) {
                $debit = round((float) $row->debit, 2);
                $credit = round((float) $row->credit, 2);
                $net = round($debit - $credit, 2);
                $meta = AccountTypes::TYPES[$row->type] ?? null;

                return [
                    'account_id' => $row->id,
                    'code' => $row->code,
                    'name' => $row->name,
                    'type' => $row->type,
                    'type_label' => $meta['label'] ?? $row->type,
                    'category' => $meta['category'] ?? 'Lainnya',
                    'report' => $meta['report'] ?? 'Lainnya',
                    'debit_total' => $debit,
                    'credit_total' => $credit,
                    'debit_balance' => $net > 0 ? $net : 0,
                    'credit_balance' => $net < 0 ? -$net : 0,
                ];
            })
            ->filter(fn ($row) => $row['debit_total'] > 0 || $row['credit_total'] > 0)
            ->values();

        return response()->json([
            'from' => $from,
            'to' => $to,
            'rows' => $rows,
            'total_debit' => round($rows->sum('debit_total'), 2),
            'total_credit' => round($rows->sum('credit_total'), 2),
            'total_debit_balance' => round($rows->sum('debit_balance'), 2),
            'total_credit_balance' => round($rows->sum('credit_balance'), 2),
        ]);
    }

    public function balanceSheet(Request $request): JsonResponse
    {
        $data = $request->validate(['as_of' => ['nullable', 'date_format:Y-m-d']]);
        $scope = $this->resolveScope($request);
        $asOf = $data['as_of'] ?? ($scope === 'learn' ? '2027-12-31' : date('Y-m-d'));
        $userId = $request->user()->id;

        $rows = $this->sums($userId, self::BALANCE_TYPES, null, $asOf, $scope);

        $section = function (array $types) use ($rows): array {
            $groups = [];
            foreach ($types as $type) {
                $groupRows = $rows
                    ->where('type', $type)
                    ->map(function ($row) {
                        $raw = round((float) $row->debit - (float) $row->credit, 2);
                        $amount = AccountTypes::isAsset($row->type) ? $raw : -$raw;

                        return [
                            'account_id' => $row->id,
                            'code' => $row->code,
                            'name' => $row->name,
                            'type' => $row->type,
                            'amount' => round($amount, 2),
                        ];
                    })
                    ->filter(fn ($row) => abs($row['amount']) > 0.004)
                    ->values();

                if ($groupRows->isNotEmpty()) {
                    $groups[] = [
                        'label' => AccountTypes::TYPES[$type]['label'] ?? $type,
                        'rows' => $groupRows,
                        'total' => round($groupRows->sum('amount'), 2),
                    ];
                }
            }

            return [
                'groups' => $groups,
                'total' => round(collect($groups)->sum('total'), 2),
            ];
        };

        $assets = $section(self::ASSET_TYPES);
        $liabilities = $section(self::LIABILITY_TYPES);
        $equity = $section(self::EQUITY_TYPES);

        $income = $this->sums($userId, self::INCOME_TYPES, null, $asOf, $scope)
            ->sum(fn ($row) => round((float) $row->credit - (float) $row->debit, 2));
        $expense = $this->sums($userId, self::EXPENSE_TYPES, null, $asOf, $scope)
            ->sum(fn ($row) => round((float) $row->debit - (float) $row->credit, 2));
        $earnings = round($income - $expense, 2);

        $equityTotal = round($equity['total'] + $earnings, 2);
        $liabilitiesAndEquity = round($liabilities['total'] + $equityTotal, 2);

        return response()->json([
            'as_of' => $asOf,
            'assets' => $assets,
            'liabilities' => $liabilities,
            'equity' => [
                'groups' => $equity['groups'],
                'earnings' => [
                    'label' => 'Laba tahun berjalan',
                    'amount' => $earnings,
                ],
                'total' => $equityTotal,
            ],
            'total_assets' => $assets['total'],
            'total_liabilities_and_equity' => $liabilitiesAndEquity,
            'balanced' => abs($assets['total'] - $liabilitiesAndEquity) < 0.01,
            'difference' => round($assets['total'] - $liabilitiesAndEquity, 2),
        ]);
    }

    public function profitLoss(Request $request): JsonResponse
    {
        [$from, $to] = $this->validateRange($request);
        $userId = $request->user()->id;
        $scope = $this->resolveScope($request);

        $rows = $this->sums($userId, [...self::INCOME_TYPES, ...self::EXPENSE_TYPES], $from, $to, $scope);

        $build = function (array $types) use ($rows): array {
            $groups = [];
            foreach ($types as $type) {
                $groupRows = $rows
                    ->where('type', $type)
                    ->map(function ($row) {
                        $amount = AccountTypes::isIncome($row->type)
                            ? round((float) $row->credit - (float) $row->debit, 2)
                            : round((float) $row->debit - (float) $row->credit, 2);

                        return [
                            'account_id' => $row->id,
                            'code' => $row->code,
                            'name' => $row->name,
                            'type' => $row->type,
                            'amount' => $amount,
                        ];
                    })
                    ->filter(fn ($row) => abs($row['amount']) > 0.004)
                    ->values();

                if ($groupRows->isNotEmpty()) {
                    $groups[] = [
                        'label' => AccountTypes::TYPES[$type]['label'] ?? $type,
                        'rows' => $groupRows,
                        'total' => round($groupRows->sum('amount'), 2),
                    ];
                }
            }

            return [
                'groups' => $groups,
                'total' => round(collect($groups)->sum('total'), 2),
            ];
        };

        $income = $build(self::INCOME_TYPES);
        $expenses = $build(self::EXPENSE_REPORT_TYPES);

        return response()->json([
            'from' => $from,
            'to' => $to,
            'income' => $income,
            'expenses' => $expenses,
            'net_profit' => round($income['total'] - $expenses['total'], 2),
        ]);
    }

    public function generalLedger(Request $request): JsonResponse
    {
        $data = $request->validate([
            'account_id' => [
                'required', 'integer',
                Rule::exists('accounts', 'id')->where('user_id', $request->user()->id),
            ],
            'from' => ['nullable', 'date_format:Y-m-d'],
            'to' => ['nullable', 'date_format:Y-m-d'],
        ]);

        $from = $data['from'] ?? null;
        $to = $data['to'] ?? null;
        $scope = $this->resolveScope($request);
        $account = Account::where('user_id', $request->user()->id)->findOrFail($data['account_id']);

        $opening = $from
            ? DB::table('journal_lines as l')
                ->join('journal_entries as e', 'e.id', '=', 'l.journal_entry_id')
                ->where('e.user_id', $request->user()->id)
                ->where('l.account_id', $account->id)
                ->where('e.date', '<', $from)
                ->when(
                    $scope === 'learn',
                    fn ($q) => $q->whereNotNull('e.lesson_slug'),
                    fn ($q) => $q->whereNull('e.lesson_slug'),
                )
                ->selectRaw('COALESCE(SUM(l.debit), 0) - COALESCE(SUM(l.credit), 0) as net')
                ->value('net')
            : 0;

        $balance = round((float) $opening, 2);

        $lines = DB::table('journal_lines as l')
            ->join('journal_entries as e', 'e.id', '=', 'l.journal_entry_id')
            ->where('e.user_id', $request->user()->id)
            ->where('l.account_id', $account->id)
            ->when(
                $scope === 'learn',
                fn ($q) => $q->whereNotNull('e.lesson_slug'),
                fn ($q) => $q->whereNull('e.lesson_slug'),
            )
            ->when($from, fn ($q) => $q->where('e.date', '>=', $from))
            ->when($to, fn ($q) => $q->where('e.date', '<=', $to))
            ->orderBy('e.date')
            ->orderBy('e.id')
            ->orderBy('l.id')
            ->select('l.id', 'e.id as entry_id', 'e.number', 'e.date', 'e.reference', 'e.description', 'l.debit', 'l.credit')
            ->get()
            ->map(function ($line) use (&$balance) {
                $debit = round((float) $line->debit, 2);
                $credit = round((float) $line->credit, 2);
                $balance = round($balance + $debit - $credit, 2);

                return [
                    'id' => $line->id,
                    'entry_id' => $line->entry_id,
                    'number' => $line->number,
                    'date' => $line->date,
                    'reference' => $line->reference,
                    'description' => $line->description,
                    'debit' => $debit,
                    'credit' => $credit,
                    'balance' => $balance,
                ];
            });

        $meta = AccountTypes::TYPES[$account->type] ?? null;

        return response()->json([
            'account' => [
                'id' => $account->id,
                'code' => $account->code,
                'name' => $account->name,
                'type' => $account->type,
                'type_label' => $meta['label'] ?? $account->type,
                'category' => $meta['category'] ?? 'Lainnya',
            ],
            'from' => $from,
            'to' => $to,
            'opening_balance' => round((float) $opening, 2),
            'closing_balance' => $balance,
            'rows' => $lines,
        ]);
    }

    /**
     * @return array{0: ?string, 1: ?string}
     */
    private function validateRange(Request $request): array
    {
        $data = $request->validate([
            'from' => ['nullable', 'date_format:Y-m-d'],
            'to' => ['nullable', 'date_format:Y-m-d'],
        ]);

        return [$data['from'] ?? null, $data['to'] ?? null];
    }

    private function resolveScope(Request $request): string
    {
        return $request->query('scope') === 'learn' ? 'learn' : 'app';
    }

    private function sums(int $userId, ?array $types, ?string $from, ?string $to, string $scope = 'app')
    {
        return DB::table('journal_lines as l')
            ->join('journal_entries as e', 'e.id', '=', 'l.journal_entry_id')
            ->join('accounts as a', 'a.id', '=', 'l.account_id')
            ->where('e.user_id', $userId)
            ->when(
                $scope === 'learn',
                fn ($q) => $q->whereNotNull('e.lesson_slug'),
                fn ($q) => $q->whereNull('e.lesson_slug'),
            )
            ->when($types !== null, fn ($q) => $q->whereIn('a.type', $types))
            ->when($from, fn ($q) => $q->where('e.date', '>=', $from))
            ->when($to, fn ($q) => $q->where('e.date', '<=', $to))
            ->groupBy('a.id', 'a.code', 'a.name', 'a.type')
            ->orderBy('a.code')
            ->selectRaw('a.id, a.code, a.name, a.type, COALESCE(SUM(l.debit), 0) as debit, COALESCE(SUM(l.credit), 0) as credit')
            ->get();
    }
}
