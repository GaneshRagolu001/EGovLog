<?php

// app/Http/Controllers/Api/UserController.php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\AuditService;
use Illuminate\Http\Request;
use Spatie\Permission\Models\Role;

class UserController extends Controller
{
    public function __construct(protected AuditService $audit) {}

    // List all users
    public function index()
    {
        $users = User::with('roles')
            ->latest()
            ->paginate(15);

        return response()->json($users);
    }

    // View single user
    public function show($id)
    {
        $user = User::with('roles', 'permissions')->findOrFail($id);
        return response()->json($user);
    }

    // Create user (admin only)
    public function store(Request $request)
    {
        $data = $request->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|email|unique:users',
            'password' => 'required|string|min:8',
            'role'     => 'required|string|exists:roles,name',
        ]);

        $user = User::create([
            'name'     => $data['name'],
            'email'    => $data['email'],
            'password' => bcrypt($data['password']),
        ]);

        $user->assignRole($data['role']);

        $this->audit->log(
            'created_user',
            "Created user {$user->email} with role {$data['role']}",
            'User',
            $user->id
        );

        return response()->json([
            'message' => 'User created successfully.',
            'user'    => $user->load('roles'),
        ], 201);
    }

    // Update role
    public function updateRole(Request $request, $id)
    {
        $data = $request->validate([
            'role' => 'required|string|exists:roles,name',
        ]);

        $user = User::findOrFail($id);
        $oldRole = $user->getRoleNames()->first();

        $user->syncRoles([$data['role']]);

        $this->audit->log(
            'updated_user_role',
            "Changed {$user->email} role from {$oldRole} to {$data['role']}",
            'User',
            $user->id
        );

        return response()->json([
            'message' => 'Role updated successfully.',
            'user'    => $user->load('roles'),
        ]);
    }

    // Activate / Deactivate
    public function toggleStatus(Request $request, $id)
    {
        $user = User::findOrFail($id);

        if ($user->id === auth()->id()) {
            return response()->json(['message' => 'Cannot deactivate your own account.'], 403);
        }

        $user->update(['is_active' => !$user->is_active]);
        $status = $user->is_active ? 'activated' : 'deactivated';

        $this->audit->log(
            "{$status}_user",
            "User {$user->email} was {$status}",
            'User',
            $user->id
        );

        return response()->json([
            'message' => "User {$status} successfully.",
            'user'    => $user,
        ]);
    }

    // List available roles
    public function roles()
    {
        return response()->json(Role::all(['id', 'name']));
    }
}
