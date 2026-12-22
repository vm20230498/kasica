<?php

namespace Database\Seeders;

use App\Models\Budget;
use App\Models\Category;
use App\Models\Challenge;
use App\Models\ChallengeParticipation;
use App\Models\Notification;
use App\Models\NotificationRule;
use App\Models\User;
use Illuminate\Database\Seeder;

class GamificationSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::where('email', 'admin@kasica.rs')->first();
        $marko = User::where('email', 'marko@kasica.rs')->first();
        $ana = User::where('email', 'ana@kasica.rs')->first();
        $hrana = Category::whereNull('user_id')->where('name', 'Hrana')->first();
        $zabava = Category::whereNull('user_id')->where('name', 'Zabava')->first();

        // Poeni i niz dana, da napredak i rang lista ne budu prazni
        $marko->update(['points' => 128, 'streak_days' => 4, 'last_entry_date' => now()->subDay()->toDateString()]);
        $ana->update(['points' => 46, 'streak_days' => 2, 'last_entry_date' => now()->subDay()->toDateString()]);

        // Pravila obavestenja
        $prag = NotificationRule::create(['user_id' => $marko->id, 'type' => 'budget_threshold', 'value' => 75]);
        NotificationRule::create(['user_id' => $marko->id, 'type' => 'large_expense', 'value' => 10000]);
        NotificationRule::create(['user_id' => $marko->id, 'type' => 'inactivity', 'value' => 5]);
        NotificationRule::create(['user_id' => $ana->id, 'type' => 'budget_threshold', 'value' => 90]);

        // Notifikacije koje bi sistem vec napravio za probne podatke
        $budzetZabava = Budget::where('user_id', $marko->id)->where('category_id', $zabava->id)->first();
        Notification::create([
            'user_id' => $marko->id, 'notification_rule_id' => $prag->id, 'budget_id' => $budzetZabava->id,
            'type' => 'budget_threshold', 'message' => 'Potrošeno je 83% budžeta za „Zabava” u mesecu ' . now()->format('Y-m') . '.',
        ]);
        Notification::create([
            'user_id' => $marko->id, 'type' => 'level_up', 'message' => 'Čestitamo! Prešao si na nivo „Štediša”.',
            'read_at' => now(),
        ]);

        // Izazovi: jedan zavrsen, jedan objavljen koji uskoro pocinje i jedan nacrt
        $zavrsen = Challenge::create([
            'created_by' => $admin->id, 'title' => 'Deset dana sa unosom',
            'description' => 'Unesi bar jednu transakciju u deset različitih dana.',
            'condition_type' => 'entry_days', 'target_value' => 10,
            'starts_at' => now()->subDays(40)->toDateString(), 'ends_at' => now()->subDays(10)->toDateString(),
            'reward_points' => 50, 'status' => 'finished',
        ]);
        ChallengeParticipation::create(['challenge_id' => $zavrsen->id, 'user_id' => $marko->id, 'status' => 'succeeded', 'points_awarded' => 50]);

        $objavljen = Challenge::create([
            'created_by' => $admin->id, 'title' => 'Nedelja bez dostave hrane',
            'description' => 'Sedam dana potroši najviše 3.000 dinara na hranu.',
            'condition_type' => 'category_limit', 'category_id' => $hrana->id, 'target_value' => 3000,
            'starts_at' => now()->addDays(3)->toDateString(), 'ends_at' => now()->addDays(9)->toDateString(),
            'reward_points' => 40, 'status' => 'published',
        ]);
        ChallengeParticipation::create(['challenge_id' => $objavljen->id, 'user_id' => $ana->id]);

        Challenge::create([
            'created_by' => $admin->id, 'title' => 'Uštedi 5.000 dinara',
            'description' => 'U toku meseca neka ti prihodi budu bar 5.000 dinara veći od rashoda.',
            'condition_type' => 'saving_amount', 'target_value' => 5000,
            'starts_at' => now()->addMonthNoOverflow()->startOfMonth()->toDateString(),
            'ends_at' => now()->addMonthNoOverflow()->endOfMonth()->toDateString(),
            'reward_points' => 100, 'status' => 'draft',
        ]);
    }
}