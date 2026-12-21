<?php

namespace App\Http\Controllers;

use App\Services\GamificationService;
use Illuminate\Http\Request;

class ProgressController extends Controller
{
    // GET /api/progress  (poeni, nivo, niz dana i rezultati izazova)
    public function __invoke(Request $request)
    {
        $user = $request->user();

        return response()->json(['data' => [
            'points' => $user->points,
            'level' => GamificationService::nivo($user->points),
            'streak_days' => $user->streak_days,
            'last_entry_date' => $user->last_entry_date?->toDateString(),
            'challenges' => $user->challengeParticipations()->with('challenge:id,title,ends_at,status')->latest()->get(),
        ]]);
    }
}