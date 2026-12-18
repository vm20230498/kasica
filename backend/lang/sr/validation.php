<?php

// Poruke validacije na srpskom (samo pravila koja koristimo u aplikaciji)
return [
    'required' => 'Polje :attribute je obavezno.',
    'string' => 'Polje :attribute mora biti tekst.',
    'email' => 'Unesite ispravnu e-mail adresu.',
    'unique' => 'Ova vrednost za polje :attribute je već zauzeta.',
    'confirmed' => 'Lozinke se ne poklapaju.',
    'numeric' => 'Polje :attribute mora biti broj.',
    'boolean' => 'Polje :attribute mora biti da ili ne.',
    'date' => 'Polje :attribute mora biti ispravan datum.',
    'before_or_equal' => [
        'date' => 'Datum ne sme biti u budućnosti.',
    ],
    'exists' => 'Izabrana vrednost za polje :attribute ne postoji.',
    'in' => 'Izabrana vrednost za polje :attribute nije dozvoljena.',
    'regex' => 'Polje :attribute nije u ispravnom obliku.',
    'gt' => [
        'numeric' => 'Polje :attribute mora biti veće od :value.',
    ],
    'integer' => 'Polje :attribute mora biti ceo broj.',
    'after' => 'Polje :attribute mora biti datum posle :date.',
    'required_if' => 'Polje :attribute je obavezno za izabrani tip.',
    'required_with' => 'Polje :attribute je obavezno.',
    'min' => [
        'string' => 'Polje :attribute mora imati bar :min znakova.',
        'numeric' => 'Polje :attribute mora biti najmanje :min.',
    ],
    'max' => [
        'string' => 'Polje :attribute može imati najviše :max znakova.',
        'numeric' => 'Polje :attribute ne sme biti veće od :max.',
    ],

    'attributes' => [
        'name' => 'ime',
        'email' => 'e-mail',
        'password' => 'lozinka',
        'amount' => 'iznos',
        'date' => 'datum',
        'note' => 'napomena',
        'category_id' => 'kategorija',
        'type' => 'tip',
        'color' => 'boja',
        'month' => 'mesec',
        'limit_amount' => 'limit',
        'value' => 'vrednost',
        'currency' => 'valuta',
        'current_password' => 'trenutna lozinka',
        'title' => 'naziv',
        'description' => 'opis',
        'condition_type' => 'tip uslova',
        'target_value' => 'ciljna vrednost',
        'starts_at' => 'početak',
        'ends_at' => 'kraj',
        'reward_points' => 'nagradni poeni',
    ],

    // Posebne poruke za pojedina polja
    'custom' => [
        'starts_at' => ['after' => 'Izazov mora da počne posle današnjeg dana.'],
        'ends_at' => ['after' => 'Kraj mora biti posle početka.'],
    ],
];
