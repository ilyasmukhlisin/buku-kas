<?php

namespace App\Support;

class Lessons
{
    /**
     * Lesson slugs come from the learning content so new JSON missions work without backend edits.
     *
     * @return array<int, string>
     */
    public static function slugs(): array
    {
        $dir = base_path('frontend/src/data/learn');

        if (! is_dir($dir)) {
            return [];
        }

        $files = glob($dir.'/*.json') ?: [];
        sort($files);

        $slugs = [];
        foreach ($files as $file) {
            $name = basename($file, '.json');

            if (! preg_match('/^\d{2}-\d{2}-(.+)$/', $name, $matches)) {
                continue;
            }

            $data = json_decode((string) file_get_contents($file), true);
            $slug = is_array($data) && isset($data['slug']) && is_string($data['slug'])
                ? $data['slug']
                : $matches[1];

            $slugs[] = $slug;
        }

        return $slugs;
    }

    public static function exists(string $slug): bool
    {
        return in_array($slug, self::slugs(), true);
    }
}
