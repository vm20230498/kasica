<?php

namespace App\Services;

use App\Models\Budget;
use App\Models\Notification;
use App\Models\NotificationRule;
use App\Models\Transaction;

class NotificationRuleService
{
    // Poziva se posle unosa rashoda. Vraca broj novih notifikacija.
    public function proveriRashod(Transaction $t): int
    {
        if ($t->type !== 'expense') {
            return 0;
        }

        $nove = 0;
        $mesec = $t->date->format('Y-m');

        // 1) Prag budzeta: proveravaju se pravila vlasnika budzeta
        //    (kod zajednicke kategorije to je vlasnik domacinstva)
        $budzeti = Budget::with('category')
            ->where('category_id', $t->category_id)
            ->where('month', $mesec)
            ->get();

        foreach ($budzeti as $b) {
            // Licni budzet drugog korisnika za istu sistemsku kategoriju se preskace
            if (!$b->category->household_id && $b->user_id !== $t->user_id) {
                continue;
            }

            $potroseno = $this->potrosnja($b);
            $procenat = $potroseno / (float) $b->limit_amount * 100;

            $pravila = NotificationRule::where('user_id', $b->user_id)
                ->where('type', 'budget_threshold')
                ->where('is_active', true)
                ->get();

            foreach ($pravila as $p) {
                if ($procenat < (float) $p->value) {
                    continue;
                }
                // Za isto pravilo i budzet notifikacija se salje samo jednom
                $vecPoslato = Notification::where('notification_rule_id', $p->id)
                    ->where('budget_id', $b->id)
                    ->exists();
                if ($vecPoslato) {
                    continue;
                }
                Notification::create([
                    'user_id' => $b->user_id,
                    'notification_rule_id' => $p->id,
                    'budget_id' => $b->id,
                    'type' => 'budget_threshold',
                    'message' => sprintf('Potrošeno je %d%% budžeta za „%s” u mesecu %s.', round($procenat), $b->category->name, $mesec),
                ]);
                $nove++;
            }
        }

        // 2) Veliki pojedinacni trosak: pravila korisnika koji je uneo rashod
        $pravila = NotificationRule::where('user_id', $t->user_id)
            ->where('type', 'large_expense')
            ->where('is_active', true)
            ->get();
        foreach ($pravila as $p) {
            if ((float) $t->amount >= (float) $p->value) {
                Notification::create([
                    'user_id' => $t->user_id,
                    'notification_rule_id' => $p->id,
                    'type' => 'large_expense',
                    'message' => sprintf('Uneo si veliki trošak: %s RSD (%s).', number_format((float) $t->amount, 2, ',', '.'), $t->category->name),
                ]);
                $nove++;
            }
        }

        return $nove;
    }

    // Koliko je potroseno u kategoriji budzeta tokom njegovog meseca
    public function potrosnja(Budget $b): float
    {
        $q = Transaction::where('category_id', $b->category_id)
            ->where('type', 'expense')
            ->where('date', 'like', $b->month . '%');

        // Za zajednicku kategoriju racuna se potrosnja svih clanova
        if (!$b->category->household_id) {
            $q->where('user_id', $b->user_id);
        }

        return (float) $q->sum('amount');
    }
}