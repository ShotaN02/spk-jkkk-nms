import { useState, useEffect } from 'react';
import { Head, router, useForm, Link } from '@inertiajs/react';
import SidebarLayout from '@/Layouts/SidebarLayout';

export default function Index({ penduduks, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [editingPenduduk, setEditingPenduduk] = useState(null);

    // Create Form
    const createForm = useForm({
        nama: '',
        no_ic: '',
        no_tel: '',
        email: '',
        status: 'Dewasa',
        alamat: '',
    });

    // Edit Form
    const editForm = useForm({
        nama: '',
        no_ic: '',
        no_tel: '',
        email: '',
        status: 'Dewasa',
        alamat: '',
    });

    // Search and filter debounce
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            router.get(
                '/penduduk',
                { search: search, status: statusFilter },
                { preserveState: true, replace: true }
            );
        }, 300);

        return () => clearTimeout(timeoutId);
    }, [search, statusFilter]);

    // Handle Create Submit
    const handleCreateSubmit = (e) => {
        e.preventDefault();
        createForm.post('/penduduk', {
            onSuccess: () => {
                setIsCreateModalOpen(false);
                createForm.reset();
            },
        });
    };

    // Open Edit Modal & Populate Form
    const openEditModal = (item) => {
        setEditingPenduduk(item);
        editForm.setData({
            nama: item.nama || '',
            no_ic: item.no_ic || '',
            no_tel: item.no_tel || '',
            email: item.email || '',
            status: item.status || 'Dewasa',
            alamat: item.alamat || '',
        });
    };

    // Handle Edit Submit
    const handleEditSubmit = (e) => {
        e.preventDefault();
        editForm.put(`/penduduk/${editingPenduduk.id}`, {
            onSuccess: () => {
                setEditingPenduduk(null);
                editForm.reset();
            },
        });
    };

    // Handle Delete
    const handleDelete = (item) => {
        if (confirm(`Adakah anda pasti ingin memadam rekod "${item.nama}"?`)) {
            router.delete(`/penduduk/${item.id}`, {
                preserveScroll: true,
            });
        }
    };

    // Category badge color mapping
    const getStatusBadge = (status) => {
        switch (status) {
            case 'OKU':
                return 'bg-purple-100 text-purple-800 border-purple-200';
            case 'Warga Emas':
                return 'bg-amber-100 text-amber-800 border-amber-200';
            case 'Dewasa':
                return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'Kanak-Kanak':
                return 'bg-emerald-100 text-emerald-800 border-emerald-200';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    return (
        <SidebarLayout>
            <Head title="Penduduk Kampung - SPK JKKK" />

            <div className="space-y-6">
                {/* Header & Action Button */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Senarai Penduduk Kampung</h1>
                        <p className="text-sm text-gray-500">
                            Pengurusan rekod maklumat penduduk kampung bagi SPK - JKKK.
                        </p>
                    </div>
                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition"
                    >
                        + Tambah Data Penduduk
                    </button>
                </div>

                {/* Filters & Search Toolbar */}
                <div className="flex flex-col gap-3 rounded-xl bg-white p-4 shadow-sm sm:flex-row sm:items-center">
                    <div className="relative flex-1">
                        <input
                            type="text"
                            placeholder="Cari nama, No. IC, no. telefon, email, atau alamat..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 py-2 pl-3 pr-4 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                    </div>
                    <div className="w-full sm:w-48">
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 py-2 px-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        >
                            <option value="">Semua Status</option>
                            <option value="OKU">OKU</option>
                            <option value="Warga Emas">Warga Emas</option>
                            <option value="Dewasa">Dewasa</option>
                            <option value="Kanak-Kanak">Kanak-Kanak</option>
                        </select>
                    </div>
                </div>

                {/* Table Section */}
                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-gray-600">
                            <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-700">
                                <tr>
                                    <th className="py-3.5 px-4">Nama</th>
                                    <th className="py-3.5 px-4">No. IC</th>
                                    <th className="py-3.5 px-4">No. Tel</th>
                                    <th className="py-3.5 px-4">Email</th>
                                    <th className="py-3.5 px-4">Status</th>
                                    <th className="py-3.5 px-4">Alamat</th>
                                    <th className="py-3.5 px-4 text-center">Tindakan</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {penduduks.data.length > 0 ? (
                                    penduduks.data.map((item) => (
                                        <tr key={item.id} className="hover:bg-gray-50/75 transition">
                                            <td className="py-3.5 px-4 font-medium text-gray-900 whitespace-nowrap">
                                                {item.nama}
                                            </td>
                                            <td className="py-3.5 px-4 font-mono text-xs whitespace-nowrap">
                                                {item.no_ic || '-'}
                                            </td>
                                            <td className="py-3.5 px-4 font-mono text-xs whitespace-nowrap">
                                                {item.no_tel}
                                            </td>
                                            <td className="py-3.5 px-4 text-xs whitespace-nowrap text-gray-600">
                                                {item.email || '-'}
                                            </td>
                                            <td className="py-3.5 px-4 whitespace-nowrap">
                                                <span
                                                    className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${getStatusBadge(
                                                        item.status
                                                    )}`}
                                                >
                                                    {item.status}
                                                </span>
                                            </td>
                                            <td className="py-3.5 px-4 max-w-xs truncate text-gray-500">
                                                {item.alamat}
                                            </td>
                                            {/* Action Icons */}
                                            <td className="py-3.5 px-4 text-center whitespace-nowrap">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        onClick={() => openEditModal(item)}
                                                        className="rounded p-1.5 text-blue-600 hover:bg-blue-50 transition"
                                                        title="Kemaskini"
                                                    >
                                                        <EditIcon className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(item)}
                                                        className="rounded p-1.5 text-red-600 hover:bg-red-50 transition"
                                                        title="Padam"
                                                    >
                                                        <TrashIcon className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="7" className="py-8 text-center text-sm text-gray-500">
                                            Tiada rekod penduduk dijumpai.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-200 bg-white px-4 py-3 sm:flex-row">
                        <span className="text-xs text-gray-500">
                            Menunjukkan {penduduks.from || 0} hingga {penduduks.to || 0} daripada{' '}
                            {penduduks.total} penduduk
                        </span>
                        <div className="flex items-center gap-1">
                            {penduduks.links.map((link, idx) => (
                                <Link
                                    key={idx}
                                    href={link.url || '#'}
                                    preserveScroll
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                    className={`rounded px-3 py-1 text-xs font-medium transition ${
                                        link.active
                                            ? 'bg-indigo-600 text-white'
                                            : link.url
                                            ? 'text-gray-700 hover:bg-gray-100'
                                            : 'cursor-not-allowed text-gray-300'
                                    }`}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal: Tambah Data Penduduk */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
                        <div className="flex items-center justify-between border-b pb-3">
                            <h3 className="text-lg font-bold text-gray-900">Tambah Data Penduduk</h3>
                            <button
                                onClick={() => setIsCreateModalOpen(false)}
                                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
                            >
                                &times;
                            </button>
                        </div>

                        <form onSubmit={handleCreateSubmit} className="mt-4 space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-700">Nama Penuh</label>
                                <input
                                    type="text"
                                    value={createForm.data.nama}
                                    onChange={(e) => createForm.setData('nama', e.target.value)}
                                    placeholder="cth. Ahmad bin Kassim"
                                    className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                    required
                                />
                                {createForm.errors.nama && (
                                    <p className="text-xs text-red-500 mt-1">{createForm.errors.nama}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700">No. Kad Pengenalan (IC)</label>
                                    <input
                                        type="text"
                                        value={createForm.data.no_ic}
                                        onChange={(e) => createForm.setData('no_ic', e.target.value)}
                                        placeholder="cth. 800101-12-1234"
                                        className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                        required
                                    />
                                    {createForm.errors.no_ic && (
                                        <p className="text-xs text-red-500 mt-1">{createForm.errors.no_ic}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-700">Nombor Telefon</label>
                                    <input
                                        type="text"
                                        value={createForm.data.no_tel}
                                        onChange={(e) => createForm.setData('no_tel', e.target.value)}
                                        placeholder="cth. 012-3456789"
                                        className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                        required
                                    />
                                    {createForm.errors.no_tel && (
                                        <p className="text-xs text-red-500 mt-1">{createForm.errors.no_tel}</p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700">Alamat Email (Pilihan)</label>
                                    <input
                                        type="email"
                                        value={createForm.data.email}
                                        onChange={(e) => createForm.setData('email', e.target.value)}
                                        placeholder="cth. ahmad@gmail.com"
                                        className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                    />
                                    {createForm.errors.email && (
                                        <p className="text-xs text-red-500 mt-1">{createForm.errors.email}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-700">Kategori Status</label>
                                    <select
                                        value={createForm.data.status}
                                        onChange={(e) => createForm.setData('status', e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                    >
                                        <option value="Dewasa">Dewasa</option>
                                        <option value="Warga Emas">Warga Emas</option>
                                        <option value="OKU">OKU</option>
                                        <option value="Kanak-Kanak">Kanak-Kanak</option>
                                    </select>
                                    {createForm.errors.status && (
                                        <p className="text-xs text-red-500 mt-1">{createForm.errors.status}</p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-700">Alamat Rumah</label>
                                <textarea
                                    value={createForm.data.alamat}
                                    onChange={(e) => createForm.setData('alamat', e.target.value)}
                                    placeholder="No. Rumah, Lorong, Jalan Kampung..."
                                    rows="3"
                                    className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                    required
                                />
                                {createForm.errors.alamat && (
                                    <p className="text-xs text-red-500 mt-1">{createForm.errors.alamat}</p>
                                )}
                            </div>

                            <div className="flex justify-end gap-2 border-t pt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsCreateModalOpen(false)}
                                    className="rounded-lg border border-gray-300 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={createForm.processing}
                                    className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                                >
                                    {createForm.processing ? 'Menyimpan...' : 'Simpan Data'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal: Kemaskini Data Penduduk */}
            {editingPenduduk && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
                        <div className="flex items-center justify-between border-b pb-3">
                            <h3 className="text-lg font-bold text-gray-900">Kemaskini Data Penduduk</h3>
                            <button
                                onClick={() => setEditingPenduduk(null)}
                                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
                            >
                                &times;
                            </button>
                        </div>

                        <form onSubmit={handleEditSubmit} className="mt-4 space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-700">Nama Penuh</label>
                                <input
                                    type="text"
                                    value={editForm.data.nama}
                                    onChange={(e) => editForm.setData('nama', e.target.value)}
                                    className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                    required
                                />
                                {editForm.errors.nama && (
                                    <p className="text-xs text-red-500 mt-1">{editForm.errors.nama}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700">No. Kad Pengenalan (IC)</label>
                                    <input
                                        type="text"
                                        value={editForm.data.no_ic}
                                        onChange={(e) => editForm.setData('no_ic', e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                        required
                                    />
                                    {editForm.errors.no_ic && (
                                        <p className="text-xs text-red-500 mt-1">{editForm.errors.no_ic}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-700">Nombor Telefon</label>
                                    <input
                                        type="text"
                                        value={editForm.data.no_tel}
                                        onChange={(e) => editForm.setData('no_tel', e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                        required
                                    />
                                    {editForm.errors.no_tel && (
                                        <p className="text-xs text-red-500 mt-1">{editForm.errors.no_tel}</p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700">Alamat Email</label>
                                    <input
                                        type="email"
                                        value={editForm.data.email}
                                        onChange={(e) => editForm.setData('email', e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                    />
                                    {editForm.errors.email && (
                                        <p className="text-xs text-red-500 mt-1">{editForm.errors.email}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-700">Kategori Status</label>
                                    <select
                                        value={editForm.data.status}
                                        onChange={(e) => editForm.setData('status', e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                    >
                                        <option value="Dewasa">Dewasa</option>
                                        <option value="Warga Emas">Warga Emas</option>
                                        <option value="OKU">OKU</option>
                                        <option value="Kanak-Kanak">Kanak-Kanak</option>
                                    </select>
                                    {editForm.errors.status && (
                                        <p className="text-xs text-red-500 mt-1">{editForm.errors.status}</p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-700">Alamat Rumah</label>
                                <textarea
                                    value={editForm.data.alamat}
                                    onChange={(e) => editForm.setData('alamat', e.target.value)}
                                    rows="3"
                                    className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                    required
                                />
                                {editForm.errors.alamat && (
                                    <p className="text-xs text-red-500 mt-1">{editForm.errors.alamat}</p>
                                )}
                            </div>

                            <div className="flex justify-end gap-2 border-t pt-4">
                                <button
                                    type="button"
                                    onClick={() => setEditingPenduduk(null)}
                                    className="rounded-lg border border-gray-300 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={editForm.processing}
                                    className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {editForm.processing ? 'Mengemaskini...' : 'Simpan Perubahan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </SidebarLayout>
    );
}

/* ==================================================================== */
/* ACTION SVG ICONS                                                     */
/* ==================================================================== */
function EditIcon(props) {
    return (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
            />
        </svg>
    );
}

function TrashIcon(props) {
    return (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
        </svg>
    );
}
