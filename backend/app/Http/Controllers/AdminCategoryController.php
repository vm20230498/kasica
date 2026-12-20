<?php

namespace App\Http\Controllers;

use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

// Sistemske kategorije su one koje nemaju vlasnika (user_id je prazan)
class AdminCategoryController extends Controller
{
    public function index()
    {
        $categories = Category::whereNull('user_id')
            ->withCount('transactions')
            ->orderBy('type')->orderBy('name')
            ->get();

        return response()->json(['data' => $categories]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:60', Rule::unique('categories')->whereNull('user_id')],
            'type' => 'required|in:income,expense',
            'color' => ['nullable', 'regex:/^#[0-9a-fA-F]{6}$/'],
        ]);

        $category = Category::create([
            'name' => $data['name'],
            'type' => $data['type'],
            'color' => $data['color'] ?? '#6c757d',
        ]);

        return response()->json(['data' => $category], 201);
    }

    public function show(Category $category)
    {
        if ($category->user_id !== null) {
            return response()->json(['message' => 'Kategorija nije sistemska.'], 404);
        }

        return response()->json(['data' => $category]);
    }

    public function update(Request $request, Category $category)
    {
        if ($category->user_id !== null) {
            return response()->json(['message' => 'Kategorija nije sistemska.'], 404);
        }

        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:60',
                Rule::unique('categories')->whereNull('user_id')->ignore($category->id)],
            'color' => ['sometimes', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'is_active' => 'sometimes|boolean',
        ]);

        $category->update($data);

        return response()->json(['data' => $category]);
    }

    // Kategorija koja vec ima transakcije se ne brise, nego se iskljucuje
    public function destroy(Category $category)
    {
        if ($category->user_id !== null) {
            return response()->json(['message' => 'Kategorija nije sistemska.'], 404);
        }

        if ($category->transactions()->exists()) {
            $category->update(['is_active' => false]);
            return response()->json(['message' => 'Kategorija ima transakcije, pa je samo isključena.', 'data' => $category]);
        }

        $category->delete();

        return response()->json(['message' => 'Kategorija je obrisana.']);
    }
}