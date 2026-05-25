<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RolesAndPermissionsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */


    public function run(): void
    {
        // Reset cached roles and permissions
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        $permissions = [
            'view logs',
            'delete logs',
            'export reports',
            'manage users',
            'manage servers',
            'configure alerts',
            'view audit logs',
        ];

        foreach ($permissions as $permission) {
            Permission::create(['name' => $permission]);
        }

        Role::create(['name' => 'super_admin'])->givePermissionTo(Permission::all());

        Role::create(['name' => 'security_analyst'])->givePermissionTo([
            'view logs',
            'export reports',
            'configure alerts',
        ]);

        Role::create(['name' => 'system_admin'])->givePermissionTo([
            'view logs',
            'manage servers',
            'export reports',
        ]);

        Role::create(['name' => 'viewer'])->givePermissionTo([
            'view logs',
        ]);
    }
}
