<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Notification extends Model
{
    protected $fillable = ['user_id', 'notification_rule_id', 'budget_id', 'type', 'message', 'read_at'];

    protected $casts = [
        'read_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function rule()
    {
        return $this->belongsTo(NotificationRule::class, 'notification_rule_id');
    }

    public function budget()
    {
        return $this->belongsTo(Budget::class);
    }
}