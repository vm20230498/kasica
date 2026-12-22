<?php

namespace App\Http\Controllers;

use App\Models\Budget;
use App\Models\Category;
use App\Models\Transaction;
use Illuminate\Http\Request;

class BudgetController extends Controller
{
    // GET /api/budgets?month=2026-12
    // Uz svaki budzet vraca i koliko je potroseno u tom mesecu (spent).
    public function index(Request $request)
    {
        $user = $request->user();
        $month = $request->month ?? now()->format('Y-m');

        // Svoji budzeti i budzeti zajednickih kategorija svog domacinstva
        $q = Budget::with('category')->where('month', $month)
            ->where(function ($w) use ($user) {
                $w->where('user_id', $user->id);
                if ($user->household_id) {
                    $w->orWhereHas('category', fn ($c) => $c->where('household_id', $user->household_id));
                }
            });

        $budgets = $q->get();

        foreach ($budgets as $b) {
            $spent = Transaction::where('category_id', $b->category_id)
                ->where('type', 'expense')
                ->where('date', 'like', $month . '%');

            // Za zajednicku kategoriju racuna se potrosnja svih clanova,
            // a za ostale samo potrosnja vlasnika budzeta.
            if (!$b->category->household_id) {
                $spent->where('user_id', $b->user_id);
            }

            $b->spent = (float) $spent->sum('amount');
        }

        return response()->json(['data' => $budgets]);
    }

    public function store(Request $request)
    {
        $user = $request->user();

        $data = $request->validate([
            'category_id' => 'required|exists:categories,id',
            'month' => ['required', 'regex:/^\d{4}-(0[1-9]|1[0-2])$/'],
            'limit_amount' => 'required|numeric|gt:0|max:9999999999',
        ]);

        $category = Category::visibleTo($user)->find($data['category_id']);
        if (!$category || $category->type !== 'expense') {
            return response()->json([
                'message' => 'Budžet može da se napravi samo za kategoriju rashoda.',
                'errors' => ['category_id' => ['Izaberite kategoriju rashoda.']],
            ], 422);
        }

        // Budzet za zajednicku kategoriju postavlja samo vlasnik domacinstva
        if ($category->household_id && $category->user_id !== $user->id) {
            return response()->json(['message' => 'Budžet za zajedničku kategoriju postavlja vlasnik domaćinstva.'], 403);
        }

        $postoji = Budget::where('user_id', $user->id)
            ->where('category_id', $data['category_id'])
            ->where('month', $data['month'])
            ->exists();
        if ($postoji) {
            return response()->json([
                'message' => 'Za ovu kategoriju već postoji budžet u tom mesecu.',
                'errors' => ['category_id' => ['Za ovu kategoriju već postoji budžet u tom mesecu.']],
            ], 422);
        }

        $budget = Budget::create($data + ['user_id' => $user->id]);

        return response()->json(['data' => $budget->load('category')], 201);
    }

        
    public function copyPrevious(Request $request)
    {
        $user = $request->user();
        $data = $request->validate([
            'month' => ['required', 'regex:/^\d{4}-(0[1-9]|1[0-2])$/'],
        ]);
        $prethodni = \Carbon\Carbon::createFromFormat('Y-m-d', $data['month'] . '-01')->subMonth()->format('Y-m');

        $preneto = 0;
        foreach (Budget::where('user_id', $user->id)->where('month', $prethodni)->get() as $b) {
            $postoji = Budget::where('user_id', $user->id)
                ->where('category_id', $b->category_id)
                ->where('month', $data['month'])
                ->exists();
            if (!$postoji) {
                Budget::create([
                    'user_id' => $user->id,
                    'category_id' => $b->category_id,
                    'month' => $data['month'],
                    'limit_amount' => $b->limit_amount,
                ]);
                $preneto++;
            }
        }

        return response()->json(['message' => "Preneto budžeta: {$preneto}.", 'copied' => $preneto]);
    }

    public function update(Request $request, Budget $budget)
    {
        if ($budget->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Možete menjati samo svoje budžete.'], 403);
        }

        $data = $request->validate([
            'limit_amount' => 'required|numeric|gt:0|max:9999999999',
        ]);

        $budget->update($data);

        return response()->json(['data' => $budget->load('category')]);
    }

    public function destroy(Request $request, Budget $budget)
    {
        if ($budget->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Možete brisati samo svoje budžete.'], 403);
        }

        $budget->delete();

        return response()->json(['message' => 'Budžet je obrisan.']);
    }
}