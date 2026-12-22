<?php

use Illuminate\Support\Facades\Schedule;

// Planer zadataka: pokrece se komandom "php artisan schedule:work" (ili cron na serveru)
Schedule::command('challenges:close')->dailyAt('02:00');
Schedule::command('rules:inactivity')->dailyAt('02:00');
Schedule::command('budgets:monthly-bonus')->monthlyOn(1, '02:30');
