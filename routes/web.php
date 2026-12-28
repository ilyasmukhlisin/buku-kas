<?php

use Illuminate\Support\Facades\Route;

Route::redirect('/', '/spa');

Route::get('/spa/{any?}', function () {
    $index = public_path('spa.html');

    abort_unless(is_file($index), 503, 'Frontend belum dibangun. Jalankan: cd frontend && npm run build');

    return response(file_get_contents($index), 200, [
        'Content-Type' => 'text/html; charset=UTF-8',
    ]);
})->where('any', '.*');
