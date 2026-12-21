<?php

namespace App\Http\Controllers;

use App\Models\Challenge;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AdminChallengeController extends Controller
{
    public function index()
    {
        $izazovi = Challenge::with('category:id,name')
            ->withCount('participations')
            ->orderByRaw("CASE status WHEN 'draft' THEN 0 WHEN 'published' THEN 1 WHEN 'finished' THEN 2 ELSE 3 END")
            ->orderByDesc('starts_at')
            ->get();

        return response()->json(['data' => $izazovi]);
    }

    public function store(Request $request)
    {
        $data = $this->validiraj($request);
        $data['created_by'] = $request->user()->id;
        $data['status'] = 'draft';

        $izazov = Challenge::create($data);

        return response()->json(['data' => $izazov], 201);
    }

    // Izazov moze da se menja samo dok nije poceo
    public function update(Request $request, Challenge $challenge)
    {
        if (!in_array($challenge->status, ['draft', 'published']) || $challenge->starts_at->lte(now()->startOfDay())) {
            return response()->json(['message' => 'Izazov koji je počeo ili je završen ne može da se menja.'], 422);
        }

        $challenge->update($this->validiraj($request));

        return response()->json(['data' => $challenge]);
    }

    // PATCH /api/admin/challenges/{id}/publish
    public function publish(Challenge $challenge)
    {
        if ($challenge->status !== 'draft') {
            return response()->json(['message' => 'Objaviti se može samo izazov u nacrtu.'], 422);
        }

        $challenge->update(['status' => 'published']);

        return response()->json(['data' => $challenge]);
    }

    // PATCH /api/admin/challenges/{id}/cancel
    // Prijavljeni korisnici dobijaju notifikaciju o otkazivanju
    public function cancel(Challenge $challenge)
    {
        if (!in_array($challenge->status, ['draft', 'published'])) {
            return response()->json(['message' => 'Završen izazov ne može da se otkaže.'], 422);
        }

        $challenge->update(['status' => 'cancelled']);
        foreach ($challenge->participations as $p) {
            Notification::create([
                'user_id' => $p->user_id,
                'type' => 'challenge_cancelled',
                'message' => "Izazov „{$challenge->title}” je otkazan.",
            ]);
        }

        return response()->json(['data' => $challenge]);
    }

    private function validiraj(Request $request): array
    {
        return $request->validate([
            'title' => 'required|string|max:100',
            'description' => 'required|string|max:2000',
            'condition_type' => ['required', Rule::in(['category_limit', 'entry_days', 'saving_amount'])],
            'category_id' => 'required_if:condition_type,category_limit|nullable|exists:categories,id',
            'target_value' => 'required|numeric|gt:0|max:9999999999',
            'starts_at' => 'required|date|after:today',
            'ends_at' => 'required|date|after:starts_at',
            'reward_points' => 'required|integer|min:10|max:500',
        ]);
    }
}
