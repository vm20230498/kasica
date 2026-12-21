<?php

namespace App\Services;

use App\Models\Notification;
use App\Models\Transaction;
use App\Models\User;

class GamificationService
{
    const POENI_ZA_UNOS = 2;
    const NAJVISE_DNEVNO = 10;
    const POENI_ZA_NEDELJU = 15;

    // Nivoi: od koliko poena pocinje svaki nivo
    const NIVOI = [
        ['naziv' => 'Početnik', 'od' => 0],
        ['naziv' => 'Štediša', 'od' => 100],
        ['naziv' => 'Planer', 'od' => 300],
        ['naziv' => 'Majstor budžeta', 'od' => 700],
    ];

    // Poziva se posle svakog novog unosa. Vraca broj osvojenih poena.
    public function nagradiUnos(User $user): int
    {
        $danas = now()->toDateString();
        $osvojeno = 0;

        // Najvise 10 poena dnevno: racuna se koliko je unosa vec bilo danas
        $danasnjiUnosi = Transaction::where('user_id', $user->id)
            ->whereDate('created_at', $danas)
            ->count();
        if (($danasnjiUnosi - 1) * self::POENI_ZA_UNOS < self::NAJVISE_DNEVNO) {
            $osvojeno += self::POENI_ZA_UNOS;
        }

        // Niz dana sa unosom: prvi unos u danu produzava ili zapocinje niz
        $poslednji = $user->last_entry_date?->toDateString();
        if ($poslednji !== $danas) {
            $user->streak_days = $poslednji === now()->subDay()->toDateString()
                ? $user->streak_days + 1
                : 1;
            $user->last_entry_date = $danas;

            if ($user->streak_days % 7 === 0) {
                $osvojeno += self::POENI_ZA_NEDELJU;
                $this->obavesti($user, 'streak', "Imaš {$user->streak_days} dana zaredom sa unosom! Dobijaš " . self::POENI_ZA_NEDELJU . ' poena.');
            }
            $user->save();
        }

        $this->dodajPoene($user, $osvojeno);

        return $osvojeno;
    }

    // Dodaje poene i pravi notifikaciju ako je korisnik presao na visi nivo
    public function dodajPoene(User $user, int $poeni): void
    {
        if ($poeni <= 0) {
            return;
        }

        $stariNivo = self::nivo($user->points)['naziv'];
        $user->points += $poeni;
        $user->save();

        $noviNivo = self::nivo($user->points)['naziv'];
        if ($noviNivo !== $stariNivo) {
            $this->obavesti($user, 'level_up', "Čestitamo! Prešao si na nivo „{$noviNivo}”.");
        }
    }

    // Nivo za dati broj poena, sa brojem poena potrebnim za sledeci nivo
    public static function nivo(int $poeni): array
    {
        $trenutni = self::NIVOI[0];
        $sledeci = null;
        foreach (self::NIVOI as $i => $n) {
            if ($poeni >= $n['od']) {
                $trenutni = $n;
                $sledeci = self::NIVOI[$i + 1] ?? null;
            }
        }

        return [
            'naziv' => $trenutni['naziv'],
            'od' => $trenutni['od'],
            'sledeci' => $sledeci['naziv'] ?? null,
            'sledeci_od' => $sledeci['od'] ?? null,
            'poena_do_sledeceg' => $sledeci ? $sledeci['od'] - $poeni : 0,
        ];
    }

    private function obavesti(User $user, string $tip, string $poruka): void
    {
        Notification::create(['user_id' => $user->id, 'type' => $tip, 'message' => $poruka]);
    }
}