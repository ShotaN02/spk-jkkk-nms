<?php

namespace App\Http\Controllers;

use App\Models\Aktiviti;
use App\Models\Bantuan;
use App\Models\BantuanPenerima;
use App\Models\Penduduk;
use Carbon\Carbon;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $now = Carbon::now();
        $startOfMonth = $now->copy()->startOfMonth();
        $endOfMonth = $now->copy()->endOfMonth();

        // 1. KPI Counts
        $totalPenduduk = Penduduk::count();
        $activePenduduk = Penduduk::where('status', '!=', 'Pindah')->count();
        $pendudukActiveRate = $totalPenduduk > 0 ? round(($activePenduduk / $totalPenduduk) * 100) : 100;

        $programsThisMonthCount = Aktiviti::whereBetween('tarikh', [
            $startOfMonth->toDateString(),
            $endOfMonth->toDateString(),
        ])->count();

        $activeBantuanCount = Bantuan::whereIn('status', ['Ongoing', 'Postponed'])->count();

        // 2. Pending Reports Count
        $pendingReportsCount = BantuanPenerima::whereHas('bantuan', function ($q) {
            $q->whereIn('status', ['Ongoing', 'Postponed']);
        })->where('is_reported', false)->count();

        // 3. Upcoming Programs
        $upcomingPrograms = Aktiviti::where('tarikh', '>=', $now->toDateString())
            ->whereIn('status', ['Upcoming', 'Ongoing'])
            ->orderBy('tarikh', 'asc')
            ->orderBy('masa', 'asc')
            ->take(4)
            ->get();

        // 4. Active Aid Delivery Progress
        $activeBantuans = Bantuan::with(['penerimas'])
            ->withCount('penerimas')
            ->whereIn('status', ['Ongoing', 'Postponed'])
            ->latest()
            ->take(4)
            ->get()
            ->map(function ($item) {
                $totalRecipients = $item->penerimas_count;
                $reportedCount = $item->penerimas->where('is_reported', true)->count();
                $percentage = $totalRecipients > 0 ? round(($reportedCount / $totalRecipients) * 100) : 0;

                return [
                    'id' => $item->id,
                    'nama' => $item->nama,
                    'jenis_bantuan' => $item->jenis_bantuan,
                    'jumlah_penerima' => $item->jumlah_penerima,
                    'total_recipients' => $totalRecipients,
                    'reported_count' => $reportedCount,
                    'percentage' => $percentage,
                    'status' => $item->status,
                ];
            });

        // 5. Urgent Action Items: Missing Proof Photos
        $pendingRecipients = BantuanPenerima::with([
            'bantuan:id,nama',
            'penduduk:id,nama,no_ic,no_tel',
        ])
            ->whereHas('bantuan', function ($q) {
                $q->whereIn('status', ['Ongoing', 'Postponed']);
            })
            ->where('is_reported', false)
            ->latest()
            ->take(5)
            ->get();

        return Inertia::render('Dashboard', [
            'stats' => [
                'total_penduduk' => $totalPenduduk,
                'penduduk_active_rate' => $pendudukActiveRate,
                'programs_this_month' => $programsThisMonthCount,
                'active_bantuan' => $activeBantuanCount,
                'pending_reports' => $pendingReportsCount,
            ],
            'upcomingPrograms' => $upcomingPrograms,
            'activeBantuans' => $activeBantuans,
            'pendingRecipients' => $pendingRecipients,
        ]);
    }
}
