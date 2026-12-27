<?php

namespace App\Http\Controllers;

use App\Models\Bantuan;
use App\Models\BantuanPenerima;
use App\Models\Penduduk;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class BantuanController extends Controller
{
    public function index(Request $request)
    {
        $search = $request->input('search');
        $status = $request->input('status');

        $bantuans = Bantuan::with(['penerimas.penduduk'])
            ->when($search, function ($query, $search) {
                $query->where('nama', 'like', "%{$search}%")
                      ->orWhere('penganjur', 'like', "%{$search}%");
            })
            ->when($status, function ($query, $status) {
                $query->where('status', $status);
            })
            ->latest()
            ->get();

        // Include each resident's historical aid receipt count (X kali terima)
        $penduduks = Penduduk::withCount('bantuanPenerimas')
            ->orderBy('nama')
            ->get();

        return Inertia::render('Bantuan/Index', [
            'bantuans' => $bantuans,
            'penduduks' => $penduduks,
            'filters' => [
                'search' => $search ?? '',
                'status' => $status ?? '',
            ],
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama' => 'required|string|max:255',
            'tarikh' => 'required|date',
            'penganjur' => 'required|string|max:255',
            'jenis_bantuan' => 'required|string|max:255',
            'description' => 'nullable|string',
            'jumlah_penerima' => 'nullable|integer|min:1',
            'status' => 'required|string|in:Upcoming,Ongoing,Complete',
        ]);

        Bantuan::create($validated);

        return redirect()->back()->with('success', 'Program bantuan berjaya didaftarkan.');
    }

    public function update(Request $request, Bantuan $bantuan)
    {
        $validated = $request->validate([
            'nama' => 'required|string|max:255',
            'tarikh' => 'required|date',
            'penganjur' => 'required|string|max:255',
            'jenis_bantuan' => 'required|string|max:255',
            'description' => 'nullable|string',
            'jumlah_penerima' => 'nullable|integer|min:1',
            'status' => 'required|string|in:Upcoming,Ongoing,Complete',
        ]);

        $bantuan->update($validated);

        return redirect()->back()->with('success', 'Maklumat bantuan berjaya dikemaskini.');
    }

    public function destroy(Bantuan $bantuan)
    {
        $bantuan->delete();

        return redirect()->back()->with('success', 'Program bantuan berjaya dipadam.');
    }

    public function addPenerima(Request $request, Bantuan $bantuan)
    {
        $request->validate([
            'penduduk_id' => 'required|exists:penduduks,id',
        ]);

        // Prevent duplicate recipient in same program
        $exists = BantuanPenerima::where('bantuan_id', $bantuan->id)
            ->where('penduduk_id', $request->penduduk_id)
            ->exists();

        if ($exists) {
            return redirect()->back()->withErrors(['penduduk_id' => 'Penduduk ini sudah ada dalam senarai penerima.']);
        }

        // Enforce quota limit if set
        if ($bantuan->jumlah_penerima && $bantuan->penerimas()->count() >= $bantuan->jumlah_penerima) {
            return redirect()->back()->withErrors(['penduduk_id' => 'Kuota maksimum penerima telah penuh.']);
        }

        BantuanPenerima::create([
            'bantuan_id' => $bantuan->id,
            'penduduk_id' => $request->penduduk_id,
            'is_reported' => false,
        ]);

        return redirect()->back()->with('success', 'Penerima berjaya ditambah.');
    }

    public function removePenerima(BantuanPenerima $penerima)
    {
        if (is_array($penerima->gambar)) {
            foreach ($penerima->gambar as $path) {
                Storage::disk('public')->delete($path);
            }
        }

        $penerima->delete();

        return redirect()->back()->with('success', 'Penerima berjaya dikeluarkan.');
    }

    public function saveLaporan(Request $request, BantuanPenerima $penerima)
    {
        $request->validate(
            [
                'tarikh_diberi' => 'required|date',
                'masa_diberi' => 'required',
                'lokasi_alamat' => 'required|string|max:500',
                'gambar' => 'nullable|array|max:3',
                'gambar.*' => 'image|mimes:jpg,jpeg,png,webp|max:4096',
            ],
            [
                'gambar.*.max' => 'Setiap gambar bukti mestilah tidak melebihi 4 MB.',
                'gambar.*.image' => 'Fail yang dimuat naik mestilah berformat gambar.',
                'gambar.*.mimes' => 'Format gambar yang dibenarkan hanyalah JPG, JPEG, PNG, atau WEBP.',
                'gambar.max' => 'Maksimum 3 gambar bukti sahaja dibenarkan.',
            ]
        );

        $paths = is_array($penerima->gambar) ? $penerima->gambar : [];

        if ($request->hasFile('gambar')) {
            // Delete old images if replacing
            foreach ($paths as $oldPath) {
                Storage::disk('public')->delete($oldPath);
            }
            $paths = [];
            foreach ($request->file('gambar') as $file) {
                $paths[] = $file->store('laporan', 'public');
            }
        }

        $penerima->update([
            'tarikh_diberi' => $request->tarikh_diberi,
            'masa_diberi' => $request->masa_diberi,
            'lokasi_alamat' => $request->lokasi_alamat,
            'gambar' => $paths,
            'is_reported' => true,
        ]);

        return redirect()->back()->with('success', 'Laporan penyerahan berjaya disimpan.');
    }
}
