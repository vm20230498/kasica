<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    // GET /api/notifications  (najnovije prve, uz broj neprocitanih)
    public function index(Request $request)
    {
        $user = $request->user();

        return response()->json([
            'data' => $user->notifications()->latest()->limit(50)->get(),
            'unread' => $user->notifications()->whereNull('read_at')->count(),
        ]);
    }

    // PATCH /api/notifications/{id}/read
    public function markRead(Request $request, Notification $notification)
    {
        if ($notification->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Nemate pristup ovoj notifikaciji.'], 403);
        }

        $notification->update(['read_at' => $notification->read_at ?? now()]);

        return response()->json(['data' => $notification]);
    }

    // PATCH /api/notifications/read-all
    public function markAllRead(Request $request)
    {
        $request->user()->notifications()->whereNull('read_at')->update(['read_at' => now()]);

        return response()->json(['message' => 'Sve notifikacije su označene kao pročitane.']);
    }
}