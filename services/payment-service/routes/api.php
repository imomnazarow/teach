<?php

use App\Http\Controllers\PaymentController;
use Illuminate\Support\Facades\Route;

// Avtorizatsiyadan o'tgan foydalanuvchilar uchun
Route::group(['middleware' => 'jwt.auth'], function () {
    Route::post('payments/checkout', [PaymentController::class, 'checkout']);
    Route::get('payments/history', [PaymentController::class, 'history']);
});

// To'lov tizimlari (Payme/Click) callback webhook'lari
Route::post('payments/webhook/payme', [PaymentController::class, 'webhookPayme']);
Route::post('payments/webhook/click', [PaymentController::class, 'webhookClick']);
