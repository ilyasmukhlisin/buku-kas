<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\Lessons;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LessonProgressController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $completed = $request->user()
            ->lessonProgress()
            ->where('completed', true)
            ->orderBy('lesson_slug')
            ->pluck('lesson_slug');

        return response()->json([
            'completed' => $completed,
        ]);
    }

    public function update(Request $request, string $slug): JsonResponse
    {
        abort_unless(Lessons::exists($slug), 404);

        $data = $request->validate([
            'completed' => ['required', 'boolean'],
        ]);

        $progress = $request->user()->lessonProgress()->updateOrCreate(
            ['lesson_slug' => $slug],
            ['completed' => (bool) $data['completed']],
        );

        return response()->json([
            'lesson_slug' => $progress->lesson_slug,
            'completed' => (bool) $progress->completed,
        ]);
    }
}
