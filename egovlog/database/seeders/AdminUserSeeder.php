<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

use App\Models\User;

class AdminUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */

    public function run(): void
    {
        $admin = User::create([
            'name'     => 'Super Admin',
            'email'    => 'admin@egovlog.in',
            'password' => bcrypt('Admin@1234'),
        ]);

        $admin->assignRole('super_admin');
    }
}
