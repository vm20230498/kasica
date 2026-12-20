<?php

namespace App\Http\Controllers;

use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CategoryController extends Controller
{
    // Kategorije koje prijavljeni korisnik sme da vidi
    public function index(Request $request)
    {
        $categories = Category::visibleTo($request->user())
            ->orderBy('type')
            ->orderBy('name')
            ->get();

        return response()->json(['data' => $categories]);
    }

    public function store(Request $request)
    {
        $user = $request->user();

        $data = $request->validate([
            'name' => [
                'required', 'string', 'max:60',
                Rule::unique('categories')->where('user_id', $user->id),
            ],
            'type' => 'required|in:income,expense',
            'color' => ['nullable', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'shared' => 'sometimes|boolean',
        ]);

        // Zajednicku kategoriju moze da napravi samo vlasnik domacinstva
        $householdId = null;
        if (!empty($data['shared'])) {
            if (!$user->household || $user->household->owner_id !== $user->id) {
                return response()->json(['message' => 'Samo vlasnik domaćinstva pravi zajedničke kategorije.'], 403);
            }
            $householdId = $user->household_id;
        }

        $category = Category::create([
            'user_id' => $user->id,
            'household_id' => $householdId,
            'name' => $data['name'],
            'type' => $data['type'],
            'color' => $data['color'] ?? '#6c757d',
        ]);

        return response()->json(['data' => $category], 201);
    }

    public function update(Request $request, Category $category)
    {
        $user = $request->user();
        if ($category->user_id !== $user->id) {
            return response()->json(['message' => 'Možete menjati samo svoje kategorije.'], 403);
        }

        $data = $request->validate([
            'name' => [
                'sometimes', 'required', 'string', 'max:60',
                Rule::unique('categories')->where('user_id', $user->id)->ignore($category->id),
            ],
            'color' => ['sometimes', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'is_active' => 'sometimes|boolean',
        ]);

        $category->update($data);

        return response()->json(['data' => $category]);
    }

    public function destroy(Request $request, Category $category)
    {
        if ($category->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Možete brisati samo svoje kategorije.'], 403);
        }

        if ($category->transactions()->exists()) {
            return response()->json(['message' => 'Kategorija ima transakcije i ne može se obrisati.'], 422);
        }

        $category->delete();

        return response()->json(['message' => 'Kategorija je obrisana.']);
    }
}