<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ChallengeParticipation extends Model
{
    protected $fillable = ['challenge_id', 'user_id', 'status', 'points_awarded'];

    public function challenge()
    {
        return $this->belongsTo(Challenge::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
