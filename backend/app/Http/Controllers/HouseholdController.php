<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\GamificationService;
use Illuminate\Http\Request;

class HouseholdController extends Controller
{
    // GET /api/household/leaderboard  (rang lista clanova domacinstva po poenima)
    public function leaderboard(Request $request)
    {
        $user = $request->user();
        if (!$user->household_id) {
            return response()->json(['data' => null, 'message' => 'Niste član nijednog domaćinstva.']);
        }

        $clanovi = User::where('household_id', $user->household_id)
            ->orderByDesc('points')
            ->get(['id', 'name', 'points', 'streak_days'])
            ->map(fn ($u) => $u->setAttribute('level', GamificationService::nivo($u->points)['naziv']));

        return response()->json(['data' => [
            'household' => $user->household->name,
            'members' => $clanovi,
        ]]);
    }
}