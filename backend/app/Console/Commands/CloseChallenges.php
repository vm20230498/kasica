<?php

namespace App\Console\Commands;

use App\Models\Challenge;
use App\Models\Notification;
use App\Services\ChallengeEvaluator;
use App\Services\GamificationService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class CloseChallenges extends Command
{
    protected $signature = 'challenges:close';

    protected $description = 'Zatvara izazove kojima je istekao period i dodeljuje nagradne poene';

    public function handle(ChallengeEvaluator $evaluator, GamificationService $gamifikacija): void
    {
        $izazovi = Challenge::with('participations.user')
            ->where('status', 'published')
            ->whereDate('ends_at', '<', now()->toDateString())
            ->get();

        foreach ($izazovi as $c) {
            DB::transaction(function () use ($c, $evaluator, $gamifikacija) {
                foreach ($c->participations as $p) {
                    $uspeh = $evaluator->ispunjeno($c, $p);
                    $p->update([
                        'status' => $uspeh ? 'succeeded' : 'failed',
                        'points_awarded' => $uspeh ? $c->reward_points : 0,
                    ]);
                    if ($uspeh) {
                        $gamifikacija->dodajPoene($p->user, $c->reward_points);
                    }
                    Notification::create([
                        'user_id' => $p->user_id,
                        'type' => 'challenge_result',
                        'message' => $uspeh
                            ? "Uspešno si završio izazov „{$c->title}” i dobijaš {$c->reward_points} poena."
                            : "Izazov „{$c->title}” je završen, ali uslov nije ispunjen.",
                    ]);
                }
                $c->update(['status' => 'finished']);
            });
            $this->info("Zatvoren izazov: {$c->title}");
        }
    }
}