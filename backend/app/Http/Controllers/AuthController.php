<?php

namespace App\Http\Controllers;

use App\Models\Role;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:100',
            'email' => 'required|email|max:150|unique:users',
            'password' => 'required|string|min:8|confirmed',
        ]);

        // Svaki novi nalog dobija ulogu Korisnik
        $data['role_id'] = Role::where('name', 'USER')->value('id');
        $user = User::create($data);
        $token = $user->createToken('kasica')->plainTextToken;

        return response()->json(['data' => ['user' => $user->load('role'), 'token' => $token]], 201);
    }

    public function login(Request $request)
    {
        $data = $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        // Posle 5 neuspesnih pokusaja prijava se zakljucava na jedan minut
        $key = 'login|' . strtolower($data['email']) . '|' . $request->ip();
        if (RateLimiter::tooManyAttempts($key, 5)) {
            return response()->json(['message' => 'Previše pokušaja. Pokušajte ponovo za minut.'], 429);
        }

        $user = User::where('email', $data['email'])->first();
        if (!$user || !Hash::check($data['password'], $user->password)) {
            RateLimiter::hit($key, 60);
            return response()->json(['message' => 'Pogrešan e-mail ili lozinka.'], 401);
        }

        if ($user->is_blocked) {
            return response()->json(['message' => 'Nalog je blokiran.'], 403);
        }

        RateLimiter::clear($key);
        $token = $user->createToken('kasica')->plainTextToken;

        return response()->json(['data' => ['user' => $user->load('role'), 'token' => $token]]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Odjavljeni ste.']);
    }

    public function me(Request $request)
    {
        return response()->json(['data' => $request->user()->load('role', 'household')]);
    }
}