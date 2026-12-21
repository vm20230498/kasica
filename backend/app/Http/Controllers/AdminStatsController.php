<?php

namespace App\Http\Controllers;

use App\Models\Challenge;
use App\Models\Role;
use App\Models\Transaction;

class AdminStatsController extends Controller
{
    // GET /api/admin/stats  (samo zbirni podaci, bez pojedinacnih transakcija)
    public function __invoke()
    {
        $poUlozi = Role::withCount('users')->get(['id', 'name', 'label'])
            ->map(fn ($r) => ['role' => $r->label, 'count' => $r->users_count]);

        $aktivni = Transaction::where('created_at', '>=', now()->subDays(30))
            ->distinct()->count('user_id');

        $izazovi = Challenge::withCount('participations')
            ->whereIn('status', ['published', 'finished'])
            ->orderByDesc('starts_at')
            ->get(['id', 'title', 'status']);

        return response()->json(['data' => [
            'users_by_role' => $poUlozi,
            'active_last_30_days' => $aktivni,
            'challenges' => $izazovi,
        ]]);
    }
}
