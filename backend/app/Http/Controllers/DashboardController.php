<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    // GET /api/dashboard?month=2026-12
    // Zbir prihoda i rashoda za mesec i rashodi po kategorijama (za grafikon)
    public function __invoke(Request $request)
    {
        $month = $request->month ?? now()->format('Y-m');

        $base = Transaction::where('transactions.user_id', $request->user()->id)
            ->where('transactions.date', 'like', $month . '%');

        $income = (float) (clone $base)->where('transactions.type', 'income')->sum('amount');
        $expense = (float) (clone $base)->where('transactions.type', 'expense')->sum('amount');

        $byCategory = (clone $base)->where('transactions.type', 'expense')
            ->join('categories', 'categories.id', '=', 'transactions.category_id')
            ->selectRaw('categories.name, categories.color, SUM(transactions.amount) as total')
            ->groupBy('categories.name', 'categories.color')
            ->orderByDesc('total')
            ->get();

        $latest = Transaction::with('category')
            ->where('user_id', $request->user()->id)
            ->orderByDesc('date')->orderByDesc('id')
            ->limit(5)->get();

        return response()->json(['data' => [
            'month' => $month,
            'income' => $income,
            'expense' => $expense,
            'balance' => $income - $expense,
            'by_category' => $byCategory,
            'latest' => $latest,
        ]]);
    }
}