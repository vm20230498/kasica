<?php

namespace App\Services;

use App\Models\Challenge;
use App\Models\ChallengeParticipation;
use App\Models\Transaction;

class ChallengeEvaluator
{
    // Da li je korisnik ispunio uslov izazova u periodu izazova
    public function ispunjeno(Challenge $c, ChallengeParticipation $p): bool
    {
        $q = Transaction::where('user_id', $p->user_id)
            ->whereBetween('date', [$c->starts_at->toDateString(), $c->ends_at->toDateString()]);

        switch ($c->condition_type) {
            // Potrosnja u kategoriji ne sme da predje ciljnu vrednost
            case 'category_limit':
                return (float) (clone $q)->where('type', 'expense')
                    ->where('category_id', $c->category_id)->sum('amount') <= (float) $c->target_value;

            // Broj razlicitih dana sa bar jednim unosom
            case 'entry_days':
                return (clone $q)->distinct()->count('date') >= (int) $c->target_value;

            // Razlika prihoda i rashoda u periodu
            case 'saving_amount':
                $prihod = (float) (clone $q)->where('type', 'income')->sum('amount');
                $rashod = (float) (clone $q)->where('type', 'expense')->sum('amount');
                return $prihod - $rashod >= (float) $c->target_value;
        }

        return false;
    }
}