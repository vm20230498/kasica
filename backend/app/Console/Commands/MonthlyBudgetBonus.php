<?php

namespace App\Console\Commands;

use App\Models\Budget;
use App\Models\Notification;
use App\Services\GamificationService;
use App\Services\NotificationRuleService;
use Illuminate\Console\Command;

class MonthlyBudgetBonus extends Command
{
    protected $signature = 'budgets:monthly-bonus {month? : mesec u obliku GGGG-MM, podrazumevano prethodni}';

    protected $description = 'Dodeljuje 30 poena korisnicima kojima nijedan budžet nije prekoračen u mesecu';

    const BONUS = 30;

    public function handle(NotificationRuleService $pravila, GamificationService $gamifikacija): void
    {
        $mesec = $this->argument('month') ?? now()->subMonth()->format('Y-m');

        $poKorisniku = Budget::with(['category', 'user'])->where('month', $mesec)->get()->groupBy('user_id');

        foreach ($poKorisniku as $budzeti) {
            $user = $budzeti->first()->user;

            // Bonus se dodeljuje samo jednom za isti mesec
            $vecDobio = Notification::where('user_id', $user->id)
                ->where('type', 'month_bonus')
                ->where('message', 'like', "%{$mesec}%")
                ->exists();
            if ($vecDobio) {
                continue;
            }

            $prekoracen = $budzeti->contains(fn ($b) => $pravila->potrosnja($b) > (float) $b->limit_amount);
            if ($prekoracen) {
                continue;
            }

            $gamifikacija->dodajPoene($user, self::BONUS);
            Notification::create([
                'user_id' => $user->id,
                'type' => 'month_bonus',
                'message' => "U mesecu {$mesec} nijedan budžet nije prekoračen. Dobijaš " . self::BONUS . ' poena.',
            ]);
        }
    }
}