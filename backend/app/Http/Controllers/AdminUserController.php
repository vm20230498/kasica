<?php

namespace App\Http\Controllers;

use App\Models\Role;
use App\Models\User;
use Illuminate\Http\Request;

class AdminUserController extends Controller
{
    // GET /api/admin/users?search=marko&role=USER
    public function index(Request $request)
    {
        $q = User::with('role');

        if ($request->search) {
            $q->where(fn ($w) => $w->where('name', 'like', "%{$request->search}%")
                ->orWhere('email', 'like', "%{$request->search}%"));
        }
        if ($request->role) {
            $q->whereHas('role', fn ($r) => $r->where('name', $request->role));
        }

        if ($request->status === 'blocked') {
            $q->where('is_blocked', true);
        } elseif ($request->status === 'active') {
            $q->where('is_blocked', false);
        }

        return $q->orderBy('name')->paginate(20);
    }

    // PATCH /api/admin/users/{id}  (blokiranje, deblokiranje, promena uloge)
    public function update(Request $request, User $user)
    {
        if ($user->id === $request->user()->id) {
            return response()->json(['message' => 'Ne možete menjati sopstveni nalog.'], 403);
        }

        $data = $request->validate([
            'is_blocked' => 'sometimes|boolean',
            // Uloga Clan domacinstva se dobija samo dodavanjem u domacinstvo
            'role' => 'sometimes|in:USER,ADMIN',
        ]);

        if (isset($data['role'])) {
            // Korisniku koji je u domacinstvu uloga se menja kroz domacinstvo
            if ($user->household_id) {
                return response()->json([
                    'message' => 'Korisnik je u domaćinstvu. Prvo ga uklonite iz domaćinstva.',
                ], 422);
            }
            $data['role_id'] = Role::where('name', $data['role'])->value('id');
            unset($data['role']);
        }

        $user->update($data);

        // Blokirani korisnik odmah gubi pristup (brisu se svi njegovi tokeni)
        if ($user->is_blocked) {
            $user->tokens()->delete();
        }

        return response()->json(['data' => $user->load('role')]);
    }
}
