<?php

namespace App\Http\Controllers;

use App\Models\NotificationRule;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class NotificationRuleController extends Controller
{
    // Dozvoljen opseg vrednosti za svaki tip pravila
    const OPSEG = [
        'budget_threshold' => [1, 100],          // procenat budzeta
        'large_expense' => [1, 9999999999],      // iznos u dinarima
        'inactivity' => [1, 30],                 // broj dana bez unosa
    ];

    public function index(Request $request)
    {
        return response()->json(['data' => $request->user()->notificationRules()->orderBy('type')->get()]);
    }

    public function store(Request $request)
    {
        $user = $request->user();
        $data = $request->validate([
            'type' => ['required', Rule::in(array_keys(self::OPSEG))],
            'value' => 'required|numeric',
        ]);

        if ($greska = $this->proveriOpseg($data['type'], $data['value'])) {
            return $greska;
        }

        $postoji = $user->notificationRules()
            ->where('type', $data['type'])->where('value', $data['value'])->where('is_active', true)->exists();
        if ($postoji) {
            return response()->json([
                'message' => 'Već imate aktivno pravilo istog tipa sa istom vrednošću.',
                'errors' => ['value' => ['Ovo pravilo već postoji.']],
            ], 422);
        }

        $rule = $user->notificationRules()->create($data);

        return response()->json(['data' => $rule], 201);
    }

    // PATCH /api/notification-rules/{id}  (ukljucivanje, iskljucivanje i izmena vrednosti)
    public function update(Request $request, NotificationRule $notificationRule)
    {
        if ($notificationRule->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Možete menjati samo svoja pravila.'], 403);
        }

        $data = $request->validate([
            'value' => 'sometimes|numeric',
            'is_active' => 'sometimes|boolean',
        ]);

        if (isset($data['value']) && ($greska = $this->proveriOpseg($notificationRule->type, $data['value']))) {
            return $greska;
        }

        $notificationRule->update($data);

        return response()->json(['data' => $notificationRule]);
    }

    public function destroy(Request $request, NotificationRule $notificationRule)
    {
        if ($notificationRule->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Možete brisati samo svoja pravila.'], 403);
        }

        $notificationRule->delete();

        return response()->json(['message' => 'Pravilo je obrisano.']);
    }

    private function proveriOpseg(string $tip, $vrednost)
    {
        [$min, $max] = self::OPSEG[$tip];
        if ($vrednost < $min || $vrednost > $max) {
            return response()->json([
                'message' => "Vrednost mora biti između {$min} i {$max}.",
                'errors' => ['value' => ["Dozvoljeno je od {$min} do {$max}."]],
            ], 422);
        }

        return null;
    }
}