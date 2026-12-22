<?php

use App\Http\Controllers\ChallengeController;
use App\Http\Controllers\HouseholdController;
use App\Http\Controllers\ProgressController;
use App\Http\Controllers\AdminHouseholdController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\AdminUserController;
use App\Http\Controllers\AdminCategoryController;
use App\Http\Controllers\AdminChallengeController;
use App\Http\Controllers\AdminStatsController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\BudgetController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\NotificationRuleController;

// Javne rute (gost)
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::get('/challenges/public', [ChallengeController::class, 'publicList']);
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
                                        Route::post('/budgets/copy-previous', [BudgetController::class, 'copyPrevious']);
                                        Route::apiResource('budgets', BudgetController::class)->except(['show']);
                                        Route::apiResource('notification-rules', NotificationRuleController::class)->except(['show']);
        Route::get('/notifications', [NotificationController::class, 'index']);
        Route::patch('/notifications/read-all', [NotificationController::class, 'markAllRead']);
        Route::patch('/notifications/{notification}/read', [NotificationController::class, 'markRead']);
                Route::get('/dashboard', DashboardController::class);
                        Route::get('/progress', ProgressController::class);
                                Route::get('/challenges', [ChallengeController::class, 'index']);
        Route::post('/challenges/{challenge}/join', [ChallengeController::class, 'join']);
        Route::get('/household/leaderboard', [HouseholdController::class, 'leaderboard']);
    });

    // Administrator
    Route::middleware('role:ADMIN')->prefix('admin')->group(function () {
                Route::get('/users', [AdminUserController::class, 'index']);
                Route::patch('/users/{user}', [AdminUserController::class, 'update']);
                Route::apiResource('categories', AdminCategoryController::class)->names('admin.categories');
                        // Domacinstva: samo administrator pravi domacinstvo i dodaje clanove
        Route::get('/households', [AdminHouseholdController::class, 'index']);
        Route::post('/households', [AdminHouseholdController::class, 'store']);
        Route::delete('/households/{household}', [AdminHouseholdController::class, 'destroy']);
        Route::post('/households/{household}/members', [AdminHouseholdController::class, 'addMember']);
        Route::delete('/households/{household}/members/{user}', [AdminHouseholdController::class, 'removeMember']);

        // Izazovi: admin pravi nacrt, objavljuje ga ili otkazuje
        Route::get('/challenges', [AdminChallengeController::class, 'index']);
        Route::post('/challenges', [AdminChallengeController::class, 'store']);
        Route::put('/challenges/{challenge}', [AdminChallengeController::class, 'update']);
        Route::patch('/challenges/{challenge}/publish', [AdminChallengeController::class, 'publish']);
        Route::patch('/challenges/{challenge}/cancel', [AdminChallengeController::class, 'cancel']);

                // Zbirna statistika za administratora
        Route::get('/stats', AdminStatsController::class);
    });
});
