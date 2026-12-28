<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SettingsController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        return response()->json($this->settings($request->user()));
    }

    public function update(Request $request): JsonResponse
    {
        $data = $request->validate([
            'education_mode' => ['required_without:onboarding_completed', 'boolean'],
            'onboarding_completed' => ['required_without:education_mode', 'boolean'],
        ]);

        $user = $request->user();

        if (array_key_exists('education_mode', $data)) {
            $user->education_mode = (bool) $data['education_mode'];
        }

        if (array_key_exists('onboarding_completed', $data)) {
            $user->onboarding_completed = (bool) $data['onboarding_completed'];
        }

        $user->save();

        return response()->json($this->settings($user));
    }

    private function settings(User $user): array
    {
        return [
            'education_mode' => (bool) $user->education_mode,
            'onboarding_completed' => (bool) $user->onboarding_completed,
        ];
    }
}
