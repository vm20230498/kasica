<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    protected $fillable = ['user_id', 'household_id', 'name', 'type', 'color', 'is_active'];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    // Kategorije koje korisnik sme da vidi i koristi: sistemske (bez vlasnika),
    // svoje i zajednicke kategorije svog domacinstva.
    public function scopeVisibleTo($query, User $user)
    {
        return $query->where(function ($q) use ($user) {
            $q->whereNull('user_id')
              ->orWhere('user_id', $user->id);
            if ($user->household_id) {
                $q->orWhere('household_id', $user->household_id);
            }
        });
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function household()
    {
        return $this->belongsTo(Household::class);
    }

    public function transactions()
    {
        return $this->hasMany(Transaction::class);
    }

    public function budgets()
    {
        return $this->hasMany(Budget::class);
    }
}