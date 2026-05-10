<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::create([
            'name' => 'Admin',
            'assistant_id' => 'ADM001',
            'email' => 'admin@attendance.com',
            'password' => Hash::make('password123'),
            'role' => 'admin',
        ]);

        User::create([
            'name' => 'Rio Gunawan',
            'assistant_id' => 'AS001',
            'email' => 'rio@attendance.com',
            'password' => Hash::make('password1234'),
            'role' => 'assistant',
        ]);
    }
}
