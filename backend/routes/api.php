<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\AdminUserController;
use App\Http\Controllers\AdminCategoryController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\BudgetController;

// Javne rute (gost)
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
use App\Http\Controllers\TransactionController;

// Rute samo za prijavljene korisnike
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // Korisnik i clan domacinstva vode svoje finansije
    Route::middleware('role:USER,MEMBER')->group(function () {
                Route::apiResource('transactions', TransactionController::class);
                        Route::patch('/me', [AuthController::class, 'updateProfile']);
                                Route::apiResource('categories', CategoryController::class)->except(['show']);
                                        Route::apiResource('budgets', BudgetController::class)->except(['show']);
    });

    // Administrator
    Route::middleware('role:ADMIN')->prefix('admin')->group(function () {
                Route::get('/users', [AdminUserController::class, 'index']);
                Route::patch('/users/{user}', [AdminUserController::class, 'update']);
                Route::apiResource('categories', AdminCategoryController::class)->names('admin.categories');
    });
});
