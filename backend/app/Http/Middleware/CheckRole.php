<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckRole
{
    // Upotreba u rutama: ->middleware('role:ADMIN') ili 'role:USER,MEMBER'
    public function handle(Request $request, Closure $next, ...$roles): Response
    {
        if (!in_array($request->user()?->role?->name, $roles)) {
            return response()->json(['message' => 'Nemate pravo pristupa.'], 403);
        }

        return $next($request);
    }
}
