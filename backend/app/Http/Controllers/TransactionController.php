<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Transaction;
use Illuminate\Http\Request;
use App\Services\NotificationRuleService;
use App\Services\GamificationService;
use Illuminate\Support\Facades\DB;

class TransactionController extends Controller
{
    // GET /api/transactions?month=2026-12&type=expense&category_id=3
    public function index(Request $request)
    {
        $q = Transaction::with('category')->where('user_id', $request->user()->id);

        if ($request->month) {
            $q->where('date', 'like', $request->month . '%');
        }
        if ($request->type) {
            $q->where('type', $request->type);
        }
        if ($request->category_id) {
            $q->where('category_id', $request->category_id);
        }

        return $q->orderByDesc('date')->orderByDesc('id')->paginate(15);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'category_id' => 'required|exists:categories,id',
            'amount' => 'required|numeric|gt:0|max:9999999999',
            'date' => 'required|date|before_or_equal:today',
            'note' => 'nullable|string|max:255',
        ]);

        $user = $request->user();
        $category = Category::visibleTo($user)->where('is_active', true)->find($data['category_id']);

        if (!$category) {
            return response()->json(['message' => 'Ne možete koristiti ovu kategoriju.'], 403);
        }

                
                
        [$transaction, $poeni, $notifikacije] = DB::transaction(function () use ($data, $user, $category) {
            $transaction = Transaction::create($data + [
                'user_id' => $user->id,
                'type' => $category->type,
                'household_id' => $category->household_id,
            ]);
            $transaction->load('category');

            $notifikacije = app(NotificationRuleService::class)->proveriRashod($transaction);
            $poeni = app(GamificationService::class)->nagradiUnos($user);

            return [$transaction, $poeni, $notifikacije];
        });

        return response()->json([
            'data' => $transaction,
            'points_earned' => $poeni,
            'new_notifications' => $notifikacije,
        ], 201);
    }

    public function show(Request $request, Transaction $transaction)
    {
        if ($transaction->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Nemate pristup ovoj transakciji.'], 403);
        }

        return response()->json(['data' => $transaction->load('category')]);
    }

    public function update(Request $request, Transaction $transaction)
    {
        if ($transaction->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Možete menjati samo svoje unose.'], 403);
        }

        $data = $request->validate([
            'category_id' => 'sometimes|exists:categories,id',
            'amount' => 'sometimes|numeric|gt:0|max:9999999999',
            'date' => 'sometimes|date|before_or_equal:today',
            'note' => 'nullable|string|max:255',
        ]);

        if (isset($data['category_id'])) {
            $category = Category::visibleTo($request->user())->where('is_active', true)->find($data['category_id']);
            if (!$category) {
                return response()->json(['message' => 'Ne možete koristiti ovu kategoriju.'], 403);
            }
            $data['type'] = $category->type;
            $data['household_id'] = $category->household_id;
        }

        $transaction->update($data);

        return response()->json(['data' => $transaction->load('category')]);
    }

    public function destroy(Request $request, Transaction $transaction)
    {
        if ($transaction->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Možete brisati samo svoje unose.'], 403);
        }

        $transaction->delete();

        return response()->json(['message' => 'Transakcija je obrisana.']);
    }
}