<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('challenges', function (Blueprint $table) {
            $table->id();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('category_id')->nullable()->constrained()->nullOnDelete();
            $table->string('title', 100);
            $table->text('description');
            $table->enum('condition_type', ['category_limit', 'entry_days', 'saving_amount']);
            $table->decimal('target_value', 12, 2);
            $table->date('starts_at');
            $table->date('ends_at');
            $table->unsignedSmallInteger('reward_points');
            $table->enum('status', ['draft', 'published', 'finished', 'cancelled'])->default('draft');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('challenges');
    }
};
