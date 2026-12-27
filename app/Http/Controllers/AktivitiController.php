<?php

namespace App\Http\Controllers;

use App\Mail\AktivitiAnnouncementMail;
use App\Models\Aktiviti;
use App\Models\Penduduk;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class AktivitiController extends Controller
{
    /**
     * Display a listing of activities with optional search and status filtering.
     */
    public function index(Request $request)
    {
        $search = $request->input('search');
        $status = $request->input('status');

        $aktivitis = Aktiviti::query()
            ->when($search, function ($query, $search) {
                $query->where('nama', 'like', "%{$search}%");
            })
            ->when($status, function ($query, $status) {
                $query->where('status', $status);
            })
            ->orderBy('tarikh', 'desc')
            ->get();

        // Get total count of registered residents with valid emails
        $penduduksCount = Penduduk::whereNotNull('email')
            ->where('email', '!=', '')
            ->where('status', '!=', 'Pindah')
            ->count();

        return Inertia::render('Aktiviti/Index', [
            'aktivitis' => $aktivitis,
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
            'penduduksCount' => $penduduksCount,
        ]);
    }

    /**
     * Store a newly created activity in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama' => 'required|string|max:255',
            'tarikh' => 'required|date',
            'masa' => 'required',
            'lokasi' => 'required|string|max:255',
            'yuran' => 'required|numeric|min:0',
            'status' => 'required|in:Upcoming,Ongoing,Postponed,Cancelled',
            'poster' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'confirm_conflict' => 'nullable|boolean',
        ]);

        // Check for schedule conflict on identical date and time
        if (empty($validated['confirm_conflict'])) {
            $conflict = Aktiviti::where('tarikh', $validated['tarikh'])
                ->where('masa', $validated['masa'])
                ->exists();

            if ($conflict) {
                return back()->withErrors(['conflict' => 'Terdapat program lain pada hari dan masa yang sama.']);
            }
        }

        $posterPath = null;
        if ($request->hasFile('poster')) {
            $path = $request->file('poster')->store('posters', 'public');
            $posterPath = '/storage/' . $path;
        }

        Aktiviti::create([
            'nama' => $validated['nama'],
            'tarikh' => $validated['tarikh'],
            'masa' => $validated['masa'],
            'lokasi' => $validated['lokasi'],
            'yuran' => $validated['yuran'],
            'status' => $validated['status'],
            'poster' => $posterPath,
            'created_by' => Auth::id(),
        ]);

        return back()->with('message', 'Aktiviti berjaya didaftarkan.');
    }

    /**
     * Update the specified activity in storage.
     */
    public function update(Request $request, Aktiviti $aktiviti)
    {
        $validated = $request->validate([
            'nama' => 'required|string|max:255',
            'tarikh' => 'required|date',
            'masa' => 'required',
            'lokasi' => 'required|string|max:255',
            'yuran' => 'required|numeric|min:0',
            'status' => 'required|in:Upcoming,Ongoing,Postponed,Cancelled',
            'poster' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'confirm_conflict' => 'nullable|boolean',
        ]);

        // Check for schedule conflict (excluding current record)
        if (empty($validated['confirm_conflict'])) {
            $conflict = Aktiviti::where('tarikh', $validated['tarikh'])
                ->where('masa', $validated['masa'])
                ->where('id', '!=', $aktiviti->id)
                ->exists();

            if ($conflict) {
                return back()->withErrors(['conflict' => 'Terdapat program lain pada hari dan masa yang sama.']);
            }
        }

        $posterPath = $aktiviti->poster;
        if ($request->hasFile('poster')) {
            // Delete old poster from public storage if replacing
            if ($posterPath) {
                Storage::disk('public')->delete(str_replace('/storage/', '', $posterPath));
            }
            $path = $request->file('poster')->store('posters', 'public');
            $posterPath = '/storage/' . $path;
        }

        $aktiviti->update([
            'nama' => $validated['nama'],
            'tarikh' => $validated['tarikh'],
            'masa' => $validated['masa'],
            'lokasi' => $validated['lokasi'],
            'yuran' => $validated['yuran'],
            'status' => $validated['status'],
            'poster' => $posterPath,
            'updated_by' => Auth::id(),
        ]);

        return back()->with('message', 'Maklumat aktiviti berjaya dikemaskini.');
    }

    /**
     * Remove the specified activity from storage.
     */
    public function destroy(Aktiviti $aktiviti)
    {
        if ($aktiviti->poster) {
            Storage::disk('public')->delete(str_replace('/storage/', '', $aktiviti->poster));
        }

        $aktiviti->delete();

        return back()->with('message', 'Aktiviti berjaya dipadam.');
    }

    /**
     * Dispatch email announcements for the activity to all valid active residents.
     */
    public function sendAnnouncement(Request $request, Aktiviti $aktiviti)
    {
        $recipients = Penduduk::whereNotNull('email')
            ->where('email', '!=', '')
            ->where('status', '!=', 'Pindah')
            ->get();

        if ($recipients->isEmpty()) {
            return back()->withErrors([
                'email' => 'Tiada penduduk yang mempunyai alamat emel sah dalam sistem.',
            ]);
        }

        foreach ($recipients as $penduduk) {
            Mail::to($penduduk->email)->queue(new AktivitiAnnouncementMail($aktiviti, $penduduk));
        }

        return back()->with('message', "Notifikasi pengumuman berjaya dihantar kepada {$recipients->count()} penduduk.");
    }
}
