<?php

namespace App\Models {
    if (!class_exists(\App\Models\Penduduk::class, false)) {
        class Penduduk extends \Illuminate\Database\Eloquent\Model
        {
            protected $table = 'penduduks';

            protected $fillable = [
                'nama',
                'no_ic',
                'no_tel',
                'email',
                'status',
                'alamat',
                'created_by',
                'updated_by',
            ];
        }
    }
}

namespace App\Http\Controllers {
    use App\Models\Penduduk;
    use Illuminate\Http\Request;
    use Illuminate\Support\Facades\Auth;
    use Inertia\Inertia;

    class PendudukController extends Controller
    {
        public function index(Request $request)
        {
            $search = $request->input('search');
            $status = $request->input('status');

            $penduduks = Penduduk::query()
                ->when($search, function ($query, $search) {
                    $query->where(function ($q) use ($search) {
                        $q->where('nama', 'like', "%{$search}%")
                          ->orWhere('no_ic', 'like', "%{$search}%")
                          ->orWhere('no_tel', 'like', "%{$search}%")
                          ->orWhere('email', 'like', "%{$search}%")
                          ->orWhere('alamat', 'like', "%{$search}%");
                    });
                })
                ->when($status, function ($query, $status) {
                    $query->where('status', $status);
                })
                ->latest()
                ->paginate(10)
                ->withQueryString();

            return Inertia::render('Penduduk/Index', [
                'penduduks' => $penduduks,
                'filters' => [
                    'search' => $search,
                    'status' => $status,
                ],
            ]);
        }

        public function store(Request $request)
        {
            $validated = $request->validate([
                'nama' => 'required|string|max:255',
                'no_ic' => 'required|string|max:20',
                'no_tel' => 'required|string|max:20',
                'email' => 'nullable|email|max:255',
                'status' => 'required|in:OKU,Warga Emas,Dewasa,Kanak-Kanak',
                'alamat' => 'required|string',
            ]);

            $validated['created_by'] = Auth::id();

            Penduduk::create($validated);

            return back()->with('message', 'Maklumat penduduk berjaya ditambah.');
        }

        public function update(Request $request, Penduduk $penduduk)
        {
            $validated = $request->validate([
                'nama' => 'required|string|max:255',
                'no_ic' => 'required|string|max:20',
                'no_tel' => 'required|string|max:20',
                'email' => 'nullable|email|max:255',
                'status' => 'required|in:OKU,Warga Emas,Dewasa,Kanak-Kanak',
                'alamat' => 'required|string',
            ]);

            $validated['updated_by'] = Auth::id();

            $penduduk->update($validated);

            return back()->with('message', 'Maklumat penduduk berjaya dikemaskini.');
        }

        public function destroy(Penduduk $penduduk)
        {
            $penduduk->delete();

            return back()->with('message', 'Maklumat penduduk berjaya dipadam.');
        }
    }
}
