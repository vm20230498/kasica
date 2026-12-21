<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Challenge extends Model
{
    protected $fillable = [
        'created_by', 'category_id', 'title', 'description', 'condition_type',
        'target_value', 'starts_at', 'ends_at', 'reward_points', 'status',
    ];

    protected $casts = [
        'target_value' => 'decimal:2',
        'starts_at' => 'date:Y-m-d',
        'ends_at' => 'date:Y-m-d',
    ];

    public function author()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function participations()
    {
        return $this->hasMany(ChallengeParticipation::class);
    }
}
