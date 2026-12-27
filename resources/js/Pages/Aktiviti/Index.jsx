import { useState, useEffect, useRef } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import SidebarLayout from '@/Layouts/SidebarLayout';

export default function Index({ aktivitis = [], filters = {}, penduduksCount = 0 }) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [editingAktiviti, setEditingAktiviti] = useState(null);
    const [conflictModalData, setConflictModalData] = useState(null);
    const [emailModalAktiviti, setEmailModalAktiviti] = useState(null);
    const [isSendingEmail, setIsSendingEmail] = useState(false);

    const isFirstRender = useRef(true);
    const createFileInputRef = useRef(null);
    const editFileInputRef = useRef(null);

    const createForm = useForm({
        nama: '',
        tarikh: '',
        masa: '',
        lokasi: '',
        yuran: '0.00',
        status: 'Upcoming',
        poster: null,
        confirm_conflict: false,
    });

    const editForm = useForm({
        nama: '',
        tarikh: '',
        masa: '',
        lokasi: '',
        yuran: '0.00',
        status: 'Upcoming',
        poster: null,
        confirm_conflict: false,
        _method: 'PUT',
    });

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const timeoutId = setTimeout(() => {
            router.get(
                '/aktiviti',
                { search, status: statusFilter },
                { preserveState: true, replace: true }
            );
        }, 300);

        return () => clearTimeout(timeoutId);
    }, [search, statusFilter]);

    const handleCreateSubmit = (e, forceConfirm = false) => {
        if (e) e.preventDefault();

        createForm.transform((data) => ({
            ...data,
            confirm_conflict: forceConfirm ? 1 : data.confirm_conflict,
        }));

        createForm.post('/aktiviti', {
            forceFormData: true,
            onError: (errs) => {
                if (errs.conflict) {
                    setConflictModalData({ type: 'create' });
                }
            },
            onSuccess: () => {
                setIsCreateModalOpen(false);
                setConflictModalData(null);
                createForm.reset();
                if (createFileInputRef.current) createFileInputRef.current.value = '';
            },
        });
    };

    const openEditModal = (item) => {
        setEditingAktiviti(item);
        editForm.setData({
            nama: item.nama || '',
            tarikh: (item.tarikh || '').substring(0, 10),
            masa: item.masa ? item.masa.substring(0, 5) : '',
            lokasi: item.lokasi || '',
            yuran: item.yuran ? parseFloat(item.yuran).toFixed(2) : '0.00',
            status: item.status || 'Upcoming',
            poster: null,
            confirm_conflict: false,
            _method: 'PUT',
        });
        if (editFileInputRef.current) editFileInputRef.current.value = '';
    };

    const handleEditSubmit = (e, forceConfirm = false) => {
        if (e) e.preventDefault();

        editForm.transform((data) => ({
            ...data,
            confirm_conflict: forceConfirm ? 1 : data.confirm_conflict,
        }));

        editForm.post(`/aktiviti/${editingAktiviti.id}`, {
            forceFormData: true,
            onError: (errs) => {
                if (errs.conflict) {
                    setConflictModalData({ type: 'edit' });
                }
            },
            onSuccess: () => {
                setEditingAktiviti(null);
                setConflictModalData(null);
                editForm.reset();
                if (editFileInputRef.current) editFileInputRef.current.value = '';
            },
        });
    };

    const handleDelete = (item) => {
        if (confirm(`Adakah anda pasti ingin memadam aktiviti "${item.nama}"?`)) {
            router.delete(`/aktiviti/${item.id}`, {
                preserveScroll: true,
            });
        }
    };

    const handleSendEmailAnnouncement = () => {
        if (!emailModalAktiviti) return;

        setIsSendingEmail(true);
        router.post(
            `/aktiviti/${emailModalAktiviti.id}/send-announcement`,
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setIsSendingEmail(false);
                    setEmailModalAktiviti(null);
                },
            }
        );
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'Upcoming':
                return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'Ongoing':
                return 'bg-emerald-100 text-emerald-800 border-emerald-200';
            case 'Postponed':
                return 'bg-amber-100 text-amber-800 border-amber-200';
            case 'Cancelled':
                return 'bg-rose-100 text-rose-800 border-rose-200';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    return (
        <SidebarLayout>
            <Head title="Aktiviti & Program - SPK JKKK" />

            <div className="space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Senarai Aktiviti / Program</h1>
                        <p className="text-sm text-gray-500">
                            Pengurusan acara dan program kemasyarakatan bagi SPK - JKKK.
                        </p>
                    </div>
                    <button
                        onClick={() => {
                            createForm.reset();
                            if (createFileInputRef.current) createFileInputRef.current.value = '';
                            setIsCreateModalOpen(true);
                        }}
                        className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition"
                    >
                        + Tambah Aktiviti / Program
                    </button>
                </div>

                <div className="flex flex-col gap-3 rounded-xl bg-white p-4 shadow-sm sm:flex-row sm:items-center">
                    <div className="relative flex-1">
                        <input
                            type="text"
                            placeholder="Cari mengikut nama aktiviti..."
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
                            <option value="Upcoming">Upcoming</option>
                            <option value="Ongoing">Ongoing</option>
                            <option value="Postponed">Postponed</option>
                            <option value="Cancelled">Cancelled</option>
                        </select>
                    </div>
                </div>

                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-gray-600">
                            <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-700">
                                <tr>
                                    <th className="py-3.5 px-4">Poster</th>
                                    <th className="py-3.5 px-4">Nama Aktiviti</th>
                                    <th className="py-3.5 px-4">Tarikh</th>
                                    <th className="py-3.5 px-4">Masa</th>
                                    <th className="py-3.5 px-4">Lokasi</th>
                                    <th className="py-3.5 px-4">Yuran</th>
                                    <th className="py-3.5 px-4">Status</th>
                                    <th className="py-3.5 px-4 text-center">Tindakan</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {aktivitis.length > 0 ? (
                                    aktivitis.map((item) => (
                                        <tr key={item.id} className="hover:bg-gray-50/75 transition">
                                            <td className="py-2.5 px-4 whitespace-nowrap">
                                                {item.poster ? (
                                                    <img
                                                        src={item.poster}
                                                        alt={item.nama}
                                                        className="h-9 w-7 rounded object-cover border border-gray-200 shadow-xs"
                                                    />
                                                ) : (
                                                    <div className="flex h-9 w-7 items-center justify-center rounded border border-dashed border-gray-200 bg-gray-50 text-[9px] text-gray-400">
                                                        -
                                                    </div>
                                                )}
                                            </td>
                                            <td className="py-3.5 px-4 font-medium text-gray-900 whitespace-nowrap">
                                                {item.nama}
                                            </td>
                                            <td className="py-3.5 px-4 font-mono text-xs whitespace-nowrap">
                                                {(item.tarikh || '').substring(0, 10)}
                                            </td>
                                            <td className="py-3.5 px-4 font-mono text-xs whitespace-nowrap">
                                                {item.masa ? item.masa.substring(0, 5) : '-'}
                                            </td>
                                            <td className="py-3.5 px-4 max-w-xs truncate text-gray-600">
                                                {item.lokasi}
                                            </td>
                                            <td className="py-3.5 px-4 whitespace-nowrap font-medium text-gray-900">
                                                {parseFloat(item.yuran) > 0
                                                    ? `RM ${parseFloat(item.yuran).toFixed(2)}`
                                                    : 'Percuma'}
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
                                            <td className="py-3.5 px-4 text-center whitespace-nowrap">
                                                <div className="flex items-center justify-center gap-1.5">
                                                    {/* Email Announcement Button */}
                                                    <button
                                                        onClick={() => setEmailModalAktiviti(item)}
                                                        className="rounded p-1.5 text-indigo-600 hover:bg-indigo-50 transition"
                                                        title="Hantar Notifikasi Emel"
                                                    >
                                                        <MailIcon className="h-4 w-4" />
                                                    </button>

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
                                        <td colSpan="8" className="py-8 text-center text-sm text-gray-500">
                                            Tiada rekod aktiviti dijumpai.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Modal: Tambah Aktiviti */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between border-b pb-3">
                            <h3 className="text-lg font-bold text-gray-900">Tambah Aktiviti / Program</h3>
                            <button
                                onClick={() => setIsCreateModalOpen(false)}
                                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
                            >
                                &times;
                            </button>
                        </div>

                        <form onSubmit={(e) => handleCreateSubmit(e, false)} className="mt-4 space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-700">Nama Aktiviti / Program</label>
                                <input
                                    type="text"
                                    value={createForm.data.nama}
                                    onChange={(e) => createForm.setData('nama', e.target.value)}
                                    placeholder="cth. Gotong-Royong Perdana Kampung"
                                    className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                    required
                                />
                                {createForm.errors.nama && <p className="text-xs text-red-500 mt-1">{createForm.errors.nama}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-700">Poster Program (A4 / Gambar)</label>
                                <input
                                    ref={createFileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => createForm.setData('poster', e.target.files[0] || null)}
                                    className="mt-1 w-full text-xs text-gray-500 file:mr-4 file:rounded-md file:border-0 file:bg-indigo-50 file:py-2 file:px-4 file:text-xs file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
                                />
                                {createForm.errors.poster && <p className="text-xs text-red-500 mt-1">{createForm.errors.poster}</p>}
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700">Tarikh</label>
                                    <input
                                        type="date"
                                        value={createForm.data.tarikh}
                                        onChange={(e) => createForm.setData('tarikh', e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                        required
                                    />
                                    {createForm.errors.tarikh && <p className="text-xs text-red-500 mt-1">{createForm.errors.tarikh}</p>}
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-700">Masa</label>
                                    <input
                                        type="time"
                                        value={createForm.data.masa}
                                        onChange={(e) => createForm.setData('masa', e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                        required
                                    />
                                    {createForm.errors.masa && <p className="text-xs text-red-500 mt-1">{createForm.errors.masa}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-700">Lokasi</label>
                                <input
                                    type="text"
                                    value={createForm.data.lokasi}
                                    onChange={(e) => createForm.setData('lokasi', e.target.value)}
                                    placeholder="cth. Balai Raya Kampung"
                                    className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                    required
                                />
                                {createForm.errors.lokasi && <p className="text-xs text-red-500 mt-1">{createForm.errors.lokasi}</p>}
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700">Yuran (RM)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={createForm.data.yuran}
                                        onChange={(e) => createForm.setData('yuran', e.target.value)}
                                        placeholder="0.00"
                                        className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-700">Kategori Status</label>
                                    <select
                                        value={createForm.data.status}
                                        onChange={(e) => createForm.setData('status', e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                    >
                                        <option value="Upcoming">Upcoming</option>
                                        <option value="Ongoing">Ongoing</option>
                                        <option value="Postponed">Postponed</option>
                                        <option value="Cancelled">Cancelled</option>
                                    </select>
                                </div>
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

            {/* Modal: Kemaskini Aktiviti */}
            {editingAktiviti && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between border-b pb-3">
                            <h3 className="text-lg font-bold text-gray-900">Kemaskini Aktiviti / Program</h3>
                            <button
                                onClick={() => setEditingAktiviti(null)}
                                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
                            >
                                &times;
                            </button>
                        </div>

                        <form onSubmit={(e) => handleEditSubmit(e, false)} className="mt-4 space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-700">Nama Aktiviti / Program</label>
                                <input
                                    type="text"
                                    value={editForm.data.nama}
                                    onChange={(e) => editForm.setData('nama', e.target.value)}
                                    className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-700">Ganti Poster (Pilihan)</label>
                                {editingAktiviti.poster && (
                                    <div className="my-2 h-16 w-12 overflow-hidden rounded border">
                                        <img src={editingAktiviti.poster} alt="Preview" className="h-full w-full object-cover" />
                                    </div>
                                )}
                                <input
                                    ref={editFileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => editForm.setData('poster', e.target.files[0] || null)}
                                    className="mt-1 w-full text-xs text-gray-500 file:mr-4 file:rounded-md file:border-0 file:bg-indigo-50 file:py-2 file:px-4 file:text-xs file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700">Tarikh</label>
                                    <input
                                        type="date"
                                        value={editForm.data.tarikh}
                                        onChange={(e) => editForm.setData('tarikh', e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-700">Masa</label>
                                    <input
                                        type="time"
                                        value={editForm.data.masa}
                                        onChange={(e) => editForm.setData('masa', e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-700">Lokasi</label>
                                <input
                                    type="text"
                                    value={editForm.data.lokasi}
                                    onChange={(e) => editForm.setData('lokasi', e.target.value)}
                                    className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700">Yuran (RM)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={editForm.data.yuran}
                                        onChange={(e) => editForm.setData('yuran', e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-700">Kategori Status</label>
                                    <select
                                        value={editForm.data.status}
                                        onChange={(e) => editForm.setData('status', e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                    >
                                        <option value="Upcoming">Upcoming</option>
                                        <option value="Ongoing">Ongoing</option>
                                        <option value="Postponed">Postponed</option>
                                        <option value="Cancelled">Cancelled</option>
                                    </select>
                                </div>
                            </div>

                            <div className="flex justify-end gap-2 border-t pt-4">
                                <button
                                    type="button"
                                    onClick={() => setEditingAktiviti(null)}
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

            {/* Time / Date Conflict Warning Modal */}
            {conflictModalData && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
                    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
                        <div className="flex items-center gap-3 text-amber-600">
                            <AlertTriangleIcon className="h-6 w-6 shrink-0" />
                            <h3 className="text-base font-bold text-gray-900">Perhatian: Jadual Bertindih</h3>
                        </div>

                        <p className="mt-3 text-sm text-gray-600">
                            Terdapat program lain pada hari dan masa yang sama. Adakah anda ingin teruskan?
                        </p>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setConflictModalData(null)}
                                className="rounded-lg border border-gray-300 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-100 transition"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    if (conflictModalData.type === 'create') {
                                        handleCreateSubmit(null, true);
                                    } else {
                                        handleEditSubmit(null, true);
                                    }
                                }}
                                className="rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 transition"
                            >
                                Ya, Teruskan
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal: Sahkan Hantar Pengumuman Emel */}
            {emailModalAktiviti && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
                    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl border border-gray-100">
                        <div className="flex items-center gap-3 text-indigo-600">
                            <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                                <MailIcon className="h-6 w-6" />
                            </div>
                            <div>
                                <h3 className="text-base font-bold text-gray-900">Hantar Pengumuman Emel</h3>
                                <p className="text-xs text-gray-500">Hebahan notifikasi program kepada penduduk kampung</p>
                            </div>
                        </div>

                        <div className="mt-4 rounded-lg bg-gray-50 p-3.5 space-y-2 border border-gray-100 text-xs text-gray-600">
                            <div>
                                <span className="font-semibold text-gray-700">Program: </span>
                                <span className="font-bold text-indigo-900">{emailModalAktiviti.nama}</span>
                            </div>
                            <div>
                                <span className="font-semibold text-gray-700">Tarikh & Masa: </span>
                                <span>{(emailModalAktiviti.tarikh || '').substring(0, 10)} @ {emailModalAktiviti.masa ? emailModalAktiviti.masa.substring(0, 5) : '-'}</span>
                            </div>
                            <div>
                                <span className="font-semibold text-gray-700">Lokasi: </span>
                                <span>{emailModalAktiviti.lokasi}</span>
                            </div>
                        </div>

                        <p className="mt-3 text-xs text-gray-500 leading-relaxed">
                            Emel hebahan rasmi akan dihantar kepada semua penduduk berdaftar yang mempunyai alamat emel sah.
                        </p>

                        <div className="mt-6 flex justify-end gap-2.5">
                            <button
                                type="button"
                                disabled={isSendingEmail}
                                onClick={() => setEmailModalAktiviti(null)}
                                className="rounded-lg border border-gray-300 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                disabled={isSendingEmail}
                                onClick={handleSendEmailAnnouncement}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition disabled:opacity-50"
                            >
                                {isSendingEmail ? (
                                    <>
                                        <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                                        </svg>
                                        <span>Menghantar...</span>
                                    </>
                                ) : (
                                    <>
                                        <MailIcon className="h-3.5 w-3.5" />
                                        <span>Sahkan & Hantar Emel</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </SidebarLayout>
    );
}

function EditIcon(props) {
    return (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
    );
}

function TrashIcon(props) {
    return (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
    );
}

function AlertTriangleIcon(props) {
    return (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
    );
}

function MailIcon(props) {
    return (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
    );
}
