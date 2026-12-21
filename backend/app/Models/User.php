<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory;

    protected $fillable = [
        'name',
        'email',
        'password',
        'role_id',
        'household_id',
        'is_blocked',
        'currency',
        'points',
        'streak_days',
        'last_entry_date',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_blocked' => 'boolean',
            'last_entry_date' => 'date:Y-m-d',
        ];
    }

    public function role()
    {
        return $this->belongsTo(Role::class);
    }

    public function household()
    {
        return $this->belongsTo(Household::class);
    }

    public function transactions()
    {
        return $this->hasMany(Transaction::class);
    }

    public function categories()
    {
        return $this->hasMany(Category::class);
    }

    public function budgets()
    {
        return $this->hasMany(Budget::class);
    }

    public function notificationRules()
    {
        return $this->hasMany(NotificationRule::class);
    }

    public function notifications()
    {
        return $this->hasMany(Notification::class);
    }

        public function challengeParticipations()
    {
        return $this->hasMany(ChallengeParticipation::class);
    }

    // Pomocna funkcija: da li korisnik ima datu ulogu (USER, MEMBER, ADMIN)
    public function hasRole($name)
    {
        return $this->role && $this->role->name === $name;
    }
}