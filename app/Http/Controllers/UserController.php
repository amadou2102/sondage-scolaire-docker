<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;

class UserController extends Controller
{
    public function index()
    {
        $users = User::where('etablissement_id', Auth::user()->etablissement_id)
            ->latest()
            ->get();

        return Inertia::render('Users/Index', [
            'users' => $users
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'nom'      => 'required|string|max:255',
            'prenom'   => 'required|string|max:255',
            'email'    => 'required|email|unique:users,email',
            'role'     => 'required|in:admin,creator,reader,respondent',
            'password' => 'required|min:8',
        ]);

        User::create([
            'etablissement_id'  => Auth::user()->etablissement_id,
            'nom'               => $request->nom,
            'prenom'            => $request->prenom,
            'email'             => $request->email,
            'role'              => $request->role,
            'password'          => Hash::make($request->password),
            'email_verified_at' => now(),
            'is_active'         => true,
        ]);

        return back()->with('success', 'Utilisateur cree avec succes !');
    }

    public function update(Request $request, User $user)
    {
        $request->validate([
            'nom'    => 'required|string|max:255',
            'prenom' => 'required|string|max:255',
            'role'   => 'required|in:admin,creator,reader,respondent',
        ]);

        $user->update([
            'nom'    => $request->nom,
            'prenom' => $request->prenom,
            'role'   => $request->role,
        ]);

        return back()->with('success', 'Utilisateur mis a jour !');
    }

    public function destroy(User $user)
    {
        if ($user->id === Auth::id()) {
            return back()->with('error', 'Vous ne pouvez pas supprimer votre propre compte.');
        }

        $user->delete();
        return back()->with('success', 'Utilisateur supprime.');
    }

    public function toggleActive(User $user)
    {
        $user->update(['is_active' => !$user->is_active]);
        return back()->with('success', 'Statut mis a jour !');
    }
}