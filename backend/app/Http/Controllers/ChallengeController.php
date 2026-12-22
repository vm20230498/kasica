<?php

namespace App\Http\Controllers;

use App\Models\Challenge;
use App\Models\ChallengeParticipation;
use Illuminate\Http\Request;

class ChallengeController extends Controller
{
    // GET /api/challenges/public  (gost: objavljeni izazovi koji jos traju)
    public function publicList()
    {
        $izazovi = Challenge::where('status', 'published')
            ->whereDate('ends_at', '>=', now()->toDateString())
            ->orderBy('starts_at')
            ->get(['id', 'title', 'description', 'starts_at', 'ends_at', 'reward_points']);

        return response()->json(['data' => $izazovi]);
    }

    // GET /api/challenges  (objavljeni i zavrseni izazovi, uz prijavu ulogovanog korisnika)
    public function index(Request $request)
    {
        $userId = $request->user()->id;

        $izazovi = Challenge::with(['category:id,name', 'participations' => fn ($q) => $q->where('user_id', $userId)])
            ->withCount('participations')
            ->whereIn('status', ['published', 'finished'])
            ->orderByDesc('starts_at')
            ->get()
            ->map(function ($c) {
                $c->my_participation = $c->participations->first();
                unset($c->participations);
                return $c;
            });

        return response()->json(['data' => $izazovi]);
    }

    // POST /api/challenges/{id}/join
    public function join(Request $request, Challenge $challenge)
    {
        $user = $request->user();

        if ($challenge->status !== 'published' || $challenge->starts_at->lte(now()->startOfDay())) {
            return response()->json(['message' => 'Na ovaj izazov više ne može da se prijavi, jer je počeo ili je otkazan.'], 422);
        }

        // Ako je korisnik vec prijavljen, vraca se postojeca prijava
        $prijava = ChallengeParticipation::firstOrCreate([
            'challenge_id' => $challenge->id,
            'user_id' => $user->id,
        ]);

        return response()->json(['data' => $prijava], $prijava->wasRecentlyCreated ? 201 : 200);
    }
}