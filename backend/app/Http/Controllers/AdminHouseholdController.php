<?php

namespace App\Http\Controllers;

use App\Models\Household;
use App\Models\Notification;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminHouseholdController extends Controller
{
    // Najveci broj clanova u jednom domacinstvu (vlasnik se ne racuna)
    const NAJVISE_CLANOVA = 5;

    // GET /api/admin/households
    // Vraca sva domacinstva sa vlasnikom i clanovima, i korisnike
    // koji jos nisu ni u jednom domacinstvu (za padajuce liste).
    public function index()
    {
        $households = Household::with(['owner:id,name,email', 'members' => function ($q) {
            $q->select('id', 'name', 'email', 'household_id', 'role_id')->with('role:id,name,label');
        }])->orderBy('name')->get();

        $slobodni = User::whereNull('household_id')
            ->where('is_blocked', false)
            ->whereHas('role', fn ($r) => $r->where('name', 'USER'))
            ->orderBy('name')
            ->get(['id', 'name', 'email']);

        return response()->json(['data' => $households, 'free_users' => $slobodni]);
    }

    // POST /api/admin/households  { name, owner_id }
    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:100',
            'owner_id' => 'required|exists:users,id',
        ]);

        $owner = User::with('role')->find($data['owner_id']);
        if (!$owner->hasRole('USER') || $owner->household_id) {
            return response()->json([
                'message' => 'Vlasnik mora biti korisnik koji nije ni u jednom domaćinstvu.',
                'errors' => ['owner_id' => ['Izaberite korisnika koji nije u domaćinstvu.']],
            ], 422);
        }

        $household = DB::transaction(function () use ($data, $owner) {
            $household = Household::create($data);
            $owner->update(['household_id' => $household->id]);
            return $household;
        });

        return response()->json(['data' => $household->load('owner:id,name,email')], 201);
    }

    // POST /api/admin/households/{household}/members  { user_id }
    // Korisnik postaje clan domacinstva i dobija ulogu MEMBER.
    public function addMember(Request $request, Household $household)
    {
        $data = $request->validate([
            'user_id' => 'required|exists:users,id',
        ]);

        $user = User::with('role')->find($data['user_id']);
        if (!$user->hasRole('USER') || $user->household_id) {
            return response()->json([
                'message' => 'U domaćinstvo može da se doda samo korisnik koji nije ni u jednom domaćinstvu.',
                'errors' => ['user_id' => ['Izaberite korisnika koji nije u domaćinstvu.']],
            ], 422);
        }

        $brojClanova = $household->members()->where('id', '!=', $household->owner_id)->count();
        if ($brojClanova >= self::NAJVISE_CLANOVA) {
            return response()->json([
                'message' => 'Domaćinstvo već ima najveći broj članova (' . self::NAJVISE_CLANOVA . ').',
                'errors' => ['user_id' => ['Domaćinstvo je popunjeno.']],
            ], 422);
        }

        $user->update([
            'household_id' => $household->id,
            'role_id' => Role::where('name', 'MEMBER')->value('id'),
        ]);

        // Dodati korisnik dobija notifikaciju
        Notification::create([
            'user_id' => $user->id,
            'type' => 'household_added',
            'message' => "Administrator vas je dodao u domaćinstvo „{$household->name}”.",
        ]);

        return response()->json(['data' => $user->load('role')]);
    }

    // DELETE /api/admin/households/{household}/members/{user}
    // Clan izlazi iz domacinstva i vraca se na ulogu USER.
    // Njegove transakcije ostaju, ali vise ne vidi zajednicke kategorije.
    public function removeMember(Household $household, User $user)
    {
        if ((int) $user->household_id !== $household->id) {
            return response()->json(['message' => 'Korisnik nije član ovog domaćinstva.'], 422);
        }
        if ($user->id === (int) $household->owner_id) {
            return response()->json(['message' => 'Vlasnik ne može da se ukloni. Obrišite celo domaćinstvo.'], 422);
        }

        $user->update([
            'household_id' => null,
            'role_id' => Role::where('name', 'USER')->value('id'),
        ]);

        return response()->json(['message' => 'Član je uklonjen iz domaćinstva.']);
    }

    // DELETE /api/admin/households/{household}
    // Svi clanovi se vracaju na ulogu USER. Zajednicke kategorije ostaju
    // vlasniku kao njegove obicne kategorije (household_id postaje null).
    public function destroy(Household $household)
    {
        DB::transaction(function () use ($household) {
            $household->members()->update([
                'household_id' => null,
                'role_id' => Role::where('name', 'USER')->value('id'),
            ]);
            $household->delete();
        });

        return response()->json(['message' => 'Domaćinstvo je obrisano.']);
    }
}