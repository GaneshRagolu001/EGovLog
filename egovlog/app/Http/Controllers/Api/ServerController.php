<?php

// app/Http/Controllers/Api/ServerController.php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Repositories\ServerRepository;
use Illuminate\Http\Request;

class ServerController extends Controller
{
    public function __construct(protected ServerRepository $repo) {}

    // Admin registers a new government server
    public function store(Request $request)
    {
        $data = $request->validate([
            'name'        => 'required|string|max:100',
            'ip_address'  => 'required|ip',
            'location'    => 'nullable|string|max:100',
            'environment' => 'nullable|in:production,staging,development',
        ]);

        $server = $this->repo->create($data);

        return response()->json([
            'message' => 'Server registered successfully.',
            'server'  => $server,
        ], 201);
    }

    public function index()
    {
        return response()->json($this->repo->all());
    }
}
