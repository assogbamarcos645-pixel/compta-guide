<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasRole
{
    /**
     * Vérifie côté serveur que l'utilisateur authentifié possède l'un des rôles autorisés
     * (via la colonne users.role ou la table pivot role_user).
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (! $user) {
            return response()->json([
                'error' => [
                    'code' => 'UNAUTHENTICATED',
                    'message' => 'Authentification requise.',
                ],
            ], 401);
        }

        $authorized = false;
        foreach ($roles as $role) {
            if ($user->hasRole($role)) {
                $authorized = true;
                break;
            }
        }

        if (! $authorized) {
            return response()->json([
                'error' => [
                    'code' => 'FORBIDDEN',
                    'message' => 'Accès réservé aux rôles autorisés.',
                ],
            ], 403);
        }

        return $next($request);
    }
}
