<?php

namespace App\Console\Commands;

use App\Models\Notification;
use App\Models\NotificationRule;
use Illuminate\Console\Command;

class CheckInactivity extends Command
{
    protected $signature = 'rules:inactivity';

    protected $description = 'Pravi notifikacije korisnicima koji zadati broj dana nisu ništa uneli';

    public function handle(): void
    {
        $pravila = NotificationRule::with('user')
            ->where('type', 'inactivity')
            ->where('is_active', true)
            ->get();

        foreach ($pravila as $p) {
            $u = $p->user;
            $dana = (int) $p->value;
            $poslednji = $u->last_entry_date ?? $u->created_at->startOfDay();

            if ($poslednji->diffInDays(now()->startOfDay()) < $dana) {
                continue;
            }

            // Ne salje se ponovo dok korisnik opet nesto ne unese
            $vecPoslato = Notification::where('notification_rule_id', $p->id)
                ->where('created_at', '>=', $poslednji)
                ->exists();
            if ($vecPoslato) {
                continue;
            }

            Notification::create([
                'user_id' => $u->id,
                'notification_rule_id' => $p->id,
                'type' => 'inactivity',
                'message' => "Već {$dana} dana nisi ništa uneo. Dodaj današnje troškove da ne izgubiš niz.",
            ]);
        }
    }
}