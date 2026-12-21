<?php

namespace Database\Seeders;

use App\Models\Budget;
use App\Models\Category;
use App\Models\Household;
use App\Models\Role;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $uloga = fn ($ime) => Role::where('name', $ime)->value('id');

        // Probni nalozi, lozinka za sve: lozinka123
        User::create(['name' => 'Admin', 'email' => 'admin@kasica.rs', 'password' => 'lozinka123', 'role_id' => $uloga('ADMIN')]);
        $marko = User::create(['name' => 'Marko', 'email' => 'marko@kasica.rs', 'password' => 'lozinka123', 'role_id' => $uloga('USER')]);

        $dom = Household::create(['owner_id' => $marko->id, 'name' => 'Stan na Vračaru']);
        $marko->update(['household_id' => $dom->id]);

        $ana = User::create(['name' => 'Ana', 'email' => 'ana@kasica.rs', 'password' => 'lozinka123', 'role_id' => $uloga('MEMBER'), 'household_id' => $dom->id]);

        // Sistemske kategorije (nemaju vlasnika)
        $boje = ['Hrana' => '#e4572e', 'Stanovanje' => '#29335c', 'Prevoz' => '#f3a712', 'Zabava' => '#a8c686'];
        $kat = [];
        foreach ($boje as $ime => $boja) {
            $kat[$ime] = Category::create(['name' => $ime, 'type' => 'expense', 'color' => $boja]);
        }
        $kat['Plata'] = Category::create(['name' => 'Plata', 'type' => 'income', 'color' => '#2a9d8f']);

        // Zajednicka kategorija domacinstva
        $zajednicki = Category::create([
            'user_id' => $marko->id, 'household_id' => $dom->id,
            'name' => 'Zajednički troškovi', 'type' => 'expense', 'color' => '#6f42c1',
        ]);

        // Nekoliko transakcija u tekucem mesecu da kontrolna tabla ne bude prazna
        $dan = fn ($n) => now()->startOfMonth()->addDays($n)->min(now())->format('Y-m-d');
        $unosi = [
            [$marko, $kat['Plata'], 95000, $dan(0), 'Decembarska plata'],
            [$marko, $kat['Stanovanje'], 32000, $dan(1), 'Kirija'],
            [$marko, $kat['Hrana'], 4800, $dan(2), 'Maxi'],
            [$marko, $kat['Prevoz'], 2600, $dan(3), 'Mesečna karta'],
            [$marko, $kat['Zabava'], 1500, $dan(5), 'Bioskop'],
            [$marko, $zajednicki, 6000, $dan(4), 'Struja i internet'],
            [$ana, $zajednicki, 3500, $dan(6), 'Namirnice za stan'],
            [$ana, $kat['Plata'], 70000, $dan(0), 'Plata'],
            [$ana, $kat['Hrana'], 2100, $dan(3), 'Pekara'],
        ];
        foreach ($unosi as [$u, $k, $iznos, $datum, $napomena]) {
            Transaction::create([
                'user_id' => $u->id, 'category_id' => $k->id, 'household_id' => $k->household_id,
                'type' => $k->type, 'amount' => $iznos, 'date' => $datum, 'note' => $napomena,
            ]);
        }

        $mesec = now()->format('Y-m');
        Budget::create(['user_id' => $marko->id, 'category_id' => $kat['Hrana']->id, 'month' => $mesec, 'limit_amount' => 15000]);
        Budget::create(['user_id' => $marko->id, 'category_id' => $kat['Zabava']->id, 'month' => $mesec, 'limit_amount' => 1800]);
        Budget::create(['user_id' => $marko->id, 'category_id' => $zajednicki->id, 'month' => $mesec, 'limit_amount' => 10000]);
    }
}