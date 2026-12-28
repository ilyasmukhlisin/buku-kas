<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SettingsController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        return response()->json([
            'education_mode' => (bool) $request->user()->education_mode,
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $data = $request->validate([
            'education_mode' => ['required', 'boolean'],
        ]);

        $user = $request->user();
        $user->education_mode = (bool) $data['education_mode'];
        $user->save();

        return response()->json([
            'education_mode' => (bool) $user->education_mode,
        ]);
    }
}
