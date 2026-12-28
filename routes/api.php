<?php

use App\Http\Controllers\Api\AccountController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CaseStudyController;
use App\Http\Controllers\Api\JournalEntryController;
use App\Http\Controllers\Api\LessonProgressController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\SettingsController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', fn (Request $request) => $request->user());
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/settings', [SettingsController::class, 'show']);
    Route::put('/settings', [SettingsController::class, 'update']);

    Route::get('/meta', [ReportController::class, 'meta']);
    Route::get('/dashboard', [ReportController::class, 'dashboard']);

    Route::apiResource('accounts', AccountController::class)->except(['show']);
    Route::apiResource('journal-entries', JournalEntryController::class)->parameters(['journal-entries' => 'entry']);

    Route::get('/lessons/progress', [LessonProgressController::class, 'index']);
    Route::put('/lessons/{slug}', [LessonProgressController::class, 'update']);

    Route::get('/case', [CaseStudyController::class, 'show']);
    Route::post('/case/start', [CaseStudyController::class, 'start']);
    Route::post('/case/missions/{slug}/journal', [CaseStudyController::class, 'recordJournal']);

    Route::get('/reports/trial-balance', [ReportController::class, 'trialBalance']);
    Route::get('/reports/balance-sheet', [ReportController::class, 'balanceSheet']);
    Route::get('/reports/profit-loss', [ReportController::class, 'profitLoss']);
    Route::get('/reports/general-ledger', [ReportController::class, 'generalLedger']);
});
