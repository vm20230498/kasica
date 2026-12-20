<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // Poeni, niz dana sa unosom i valuta prikaza za svakog korisnika
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->char('currency', 3)->default('RSD');
            $table->unsignedInteger('points')->default(0);
            $table->unsignedSmallInteger('streak_days')->default(0);
            $table->date('last_entry_date')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['currency', 'points', 'streak_days', 'last_entry_date']);
        });
    }
};
