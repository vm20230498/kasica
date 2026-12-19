<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        Role::create(['name' => 'USER', 'label' => 'Korisnik']);
        Role::create(['name' => 'MEMBER', 'label' => 'Član domaćinstva']);
        Role::create(['name' => 'ADMIN', 'label' => 'Administrator']);
    }
}
