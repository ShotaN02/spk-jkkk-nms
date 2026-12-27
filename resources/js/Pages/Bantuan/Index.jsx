import React, { useState, useMemo } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import SidebarLayout from '@/Layouts/SidebarLayout';

export default function Index({ bantuans = [], penduduks = [], filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');

    // Modal states
    const [showBantuanModal, setShowBantuanModal] = useState(false);
    const [editingBantuan, setEditingBantuan] = useState(null);

    const [showPenerimaModal, setShowPenerimaModal] = useState(false);
    const [selectedBantuanId, setSelectedBantuanId] = useState(null);

    const [showFillReportModal, setShowFillReportModal] = useState(false);
    const [showViewReportModal, setShowViewReportModal] = useState(false);
    const [selectedPenerima, setSelectedPenerima] = useState(null);

    // Keep selectedBantuan synced with latest Inertia props
    const selectedBantuan = useMemo(
        () => bantuans.find((b) => b.id === selectedBantuanId) || null,
        [bantuans, selectedBantuanId]
    );

    // Form for Create / Edit Bantuan
    const bantuanForm = useForm({
        nama: '',
        tarikh: '',
        penganjur: '',
        jenis_bantuan: '',
        description: '',
        jumlah_penerima: '',
        status: 'Ongoing',
    });

    // Form for Add Recipient
    const penerimaForm = useForm({
        penduduk_id: '',
    });

    // Form for Isi Laporan
    const reportForm = useForm({
        tarikh_diberi: '',
        masa_diberi: '',
        lokasi_alamat: '',
        gambar: [],
    });

    const handleFilter = (nextSearch, nextStatus) => {
        router.get(
            route('bantuan.index'),
            { search: nextSearch, status: nextStatus },
            { preserveState: true, replace: true }
        );
    };

    const openCreateBantuan = () => {
        setEditingBantuan(null);
        bantuanForm.reset();
        setShowBantuanModal(true);
    };

    const openEditBantuan = (bantuan) => {
        setEditingBantuan(bantuan);
        bantuanForm.setData({
            nama: bantuan.nama || '',
            tarikh: bantuan.tarikh || '',
            penganjur: bantuan.penganjur || '',
            jenis_bantuan: bantuan.jenis_bantuan || '',
            description: bantuan.description || '',
            jumlah_penerima: bantuan.jumlah_penerima ?? '',
            status: bantuan.status || 'Ongoing',
        });
        setShowBantuanModal(true);
    };

    const submitBantuan = (e) => {
        e.preventDefault();
        if (editingBantuan) {
            bantuanForm.put(route('bantuan.update', editingBantuan.id), {
                onSuccess: () => setShowBantuanModal(false),
            });
        } else {
            bantuanForm.post(route('bantuan.store'), {
                onSuccess: () => setShowBantuanModal(false),
            });
        }
    };

    const deleteBantuan = (id) => {
        if (confirm('Adakah anda pasti ingin memadam program bantuan ini?')) {
            router.delete(route('bantuan.destroy', id));
        }
    };

    const openPenerimaModal = (bantuan) => {
        setSelectedBantuanId(bantuan.id);
        penerimaForm.reset();
        setShowPenerimaModal(true);
    };

    const submitAddPenerima = (e) => {
        e.preventDefault();
        if (!selectedBantuan) return;
        penerimaForm.post(route('bantuan.penerima.store', selectedBantuan.id), {
            preserveScroll: true,
            onSuccess: () => penerimaForm.reset(),
        });
    };

    const removePenerima = (penerimaId) => {
        if (confirm('Keluarkan penerima ini daripada senarai?')) {
            router.delete(route('bantuan.penerima.destroy', penerimaId), {
                preserveScroll: true,
            });
        }
    };

    const openFillReportModal = (penerima) => {
        setSelectedPenerima(penerima);
        reportForm.clearErrors();
        reportForm.setData({
            tarikh_diberi: penerima.tarikh_diberi || '',
            masa_diberi: penerima.masa_diberi ? penerima.masa_diberi.slice(0, 5) : '',
            lokasi_alamat: penerima.lokasi_alamat || penerima.penduduk?.alamat || '',
            gambar: [],
        });
        setShowFillReportModal(true);
    };

    const openViewReportModal = (penerima) => {
        setSelectedPenerima(penerima);
        setShowViewReportModal(true);
    };

    const submitReport = (e) => {
        e.preventDefault();
        if (!selectedPenerima) return;
        reportForm.post(route('bantuan.penerima.laporan', selectedPenerima.id), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setShowFillReportModal(false);
                reportForm.reset();
                reportForm.clearErrors();
            },
        });
    };

    const statusBadge = (status) => {
        const styles = {
            Upcoming: 'bg-blue-100 text-blue-700',
            Ongoing: 'bg-amber-100 text-amber-700',
            Complete: 'bg-emerald-100 text-emerald-700',
        };
        return styles[status] || 'bg-gray-100 text-gray-700';
    };

    return (
        <SidebarLayout>
            <Head title="Senarai Bantuan Kebajikan" />

            <div className="p-6 space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Senarai Bantuan Kebajikan
                        </h1>
                        <p className="text-sm text-gray-500">
                            Pendaftaran dan pemantauan agihan bantuan komuniti bagi SPK JKKK.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={openCreateBantuan}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg shadow transition"
                    >
                        + Daftar Bantuan Baharu
                    </button>
                </div>

                {/* Search & Filter */}
                <div className="bg-white p-4 rounded-xl border border-gray-200 flex flex-col sm:flex-row gap-3">
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            handleFilter(e.target.value, statusFilter);
                        }}
                        placeholder="Cari mengikut nama bantuan..."
                        className="flex-1 rounded-lg border-gray-300 text-sm focus:ring-indigo-500 focus:border-indigo-500"
                    />
                    <select
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            handleFilter(search, e.target.value);
                        }}
                        className="rounded-lg border-gray-300 text-sm focus:ring-indigo-500 focus:border-indigo-500"
                    >
                        <option value="">Semua Status</option>
                        <option value="Upcoming">Upcoming</option>
                        <option value="Ongoing">Ongoing</option>
                        <option value="Complete">Complete</option>
                    </select>
                </div>

                {/* Main Table */}
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                <tr>
                                    <th className="px-4 py-3 text-left">Nama Bantuan</th>
                                    <th className="px-4 py-3 text-left">Tarikh</th>
                                    <th className="px-4 py-3 text-left">Penganjur</th>
                                    <th className="px-4 py-3 text-left">Jenis</th>
                                    <th className="px-4 py-3 text-left">Jumlah Penerima</th>
                                    <th className="px-4 py-3 text-left">Status</th>
                                    <th className="px-4 py-3 text-right">Tindakan</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 bg-white">
                                {bantuans.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="px-4 py-8 text-center text-gray-400">
                                            Tiada rekod bantuan dijumpai.
                                        </td>
                                    </tr>
                                ) : (
                                    bantuans.map((bantuan) => (
                                        <tr key={bantuan.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3 font-medium text-gray-900">
                                                <div>{bantuan.nama}</div>
                                                {bantuan.description && (
                                                    <div className="text-xs text-gray-500 truncate max-w-xs">
                                                        {bantuan.description}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-gray-600">{bantuan.tarikh}</td>
                                            <td className="px-4 py-3 text-gray-600">{bantuan.penganjur}</td>
                                            <td className="px-4 py-3 text-gray-600">{bantuan.jenis_bantuan}</td>
                                            <td className="px-4 py-3 text-gray-700 font-medium">
                                                {bantuan.penerimas?.length || 0} / {bantuan.jumlah_penerima || '∞'}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusBadge(bantuan.status)}`}>
                                                    {bantuan.status}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                                                <button
                                                    type="button"
                                                    onClick={() => openPenerimaModal(bantuan)}
                                                    className="px-3 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-md text-xs font-semibold transition"
                                                >
                                                    Penerima & Laporan ({bantuan.penerimas?.length || 0})
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => openEditBantuan(bantuan)}
                                                    className="px-2.5 py-1.5 bg-amber-50 text-amber-700 hover:bg-amber-100 rounded-md text-xs font-semibold transition"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => deleteBantuan(bantuan.id)}
                                                    className="px-2.5 py-1.5 bg-red-50 text-red-700 hover:bg-red-100 rounded-md text-xs font-semibold transition"
                                                >
                                                    Padam
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* MODAL 1: Create / Edit Bantuan */}
            {showBantuanModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
                        <div className="px-6 py-4 border-b flex justify-between items-center">
                            <h3 className="text-lg font-bold text-gray-900">
                                {editingBantuan ? 'Kemaskini Bantuan' : 'Daftar Bantuan Baharu'}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setShowBantuanModal(false)}
                                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
                            >
                                &times;
                            </button>
                        </div>
                        <form onSubmit={submitBantuan} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                                    Nama Bantuan
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={bantuanForm.data.nama}
                                    onChange={(e) => bantuanForm.setData('nama', e.target.value)}
                                    className="w-full rounded-lg border-gray-300 text-sm"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                                        Tarikh
                                    </label>
                                    <input
                                        type="date"
                                        required
                                        value={bantuanForm.data.tarikh}
                                        onChange={(e) => bantuanForm.setData('tarikh', e.target.value)}
                                        className="w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                                        Kuota Penerima
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={bantuanForm.data.jumlah_penerima}
                                        onChange={(e) => bantuanForm.setData('jumlah_penerima', e.target.value)}
                                        className="w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                                        Penganjur
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={bantuanForm.data.penganjur}
                                        onChange={(e) => bantuanForm.setData('penganjur', e.target.value)}
                                        className="w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                                        Jenis Bantuan
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={bantuanForm.data.jenis_bantuan}
                                        onChange={(e) => bantuanForm.setData('jenis_bantuan', e.target.value)}
                                        className="w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                                    Status
                                </label>
                                <select
                                    value={bantuanForm.data.status}
                                    onChange={(e) => bantuanForm.setData('status', e.target.value)}
                                    className="w-full rounded-lg border-gray-300 text-sm"
                                >
                                    <option value="Upcoming">Upcoming</option>
                                    <option value="Ongoing">Ongoing</option>
                                    <option value="Complete">Complete</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                                    Keterangan
                                </label>
                                <textarea
                                    rows="2"
                                    value={bantuanForm.data.description}
                                    onChange={(e) => bantuanForm.setData('description', e.target.value)}
                                    className="w-full rounded-lg border-gray-300 text-sm"
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowBantuanModal(false)}
                                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={bantuanForm.processing}
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700"
                                >
                                    Simpan
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 2: Penerima & Laporan */}
            {showPenerimaModal && selectedBantuan && (
                <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl overflow-hidden">
                        <div className="px-6 py-4 border-b flex justify-between items-center">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">
                                    Penerima & Laporan: {selectedBantuan.nama}
                                </h3>
                                <p className="text-xs text-gray-500">
                                    Urus senarai penerima bantuan dan rekod laporan penyerahan individu.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowPenerimaModal(false)}
                                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
                            >
                                &times;
                            </button>
                        </div>

                        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
                            {/* Add Recipient Form */}
                            <form onSubmit={submitAddPenerima} className="flex flex-col sm:flex-row gap-2">
                                <select
                                    required
                                    value={penerimaForm.data.penduduk_id}
                                    onChange={(e) => penerimaForm.setData('penduduk_id', e.target.value)}
                                    className="flex-1 rounded-lg border-gray-300 text-sm"
                                >
                                    <option value="">-- Pilih Penduduk (Penerima) --</option>
                                    {penduduks.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.nama} ({p.no_ic}) — {p.bantuan_penerimas_count || 0}x terima bantuan
                                        </option>
                                    ))}
                                </select>
                                <button
                                    type="submit"
                                    disabled={penerimaForm.processing}
                                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold whitespace-nowrap"
                                >
                                    + Tambah ke Senarai
                                </button>
                            </form>
                            {penerimaForm.errors.penduduk_id && (
                                <p className="text-xs text-red-600 -mt-3">{penerimaForm.errors.penduduk_id}</p>
                            )}

                            {/* Recipients Table */}
                            <div className="border rounded-lg overflow-hidden">
                                <table className="min-w-full divide-y divide-gray-200 text-sm">
                                    <thead className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase">
                                        <tr>
                                            <th className="px-4 py-3 text-left">Nama Penerima</th>
                                            <th className="px-4 py-3 text-left">Status Laporan</th>
                                            <th className="px-4 py-3 text-right">Tindakan</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {(!selectedBantuan.penerimas || selectedBantuan.penerimas.length === 0) ? (
                                            <tr>
                                                <td colSpan="3" className="px-4 py-6 text-center text-gray-400">
                                                    Belum ada penerima ditambah.
                                                </td>
                                            </tr>
                                        ) : (
                                            selectedBantuan.penerimas.map((penerima) => (
                                                <tr key={penerima.id}>
                                                    <td className="px-4 py-3">
                                                        <div className="font-medium text-gray-900">
                                                            {penerima.penduduk?.nama}
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            {penerima.penduduk?.no_ic}
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        {penerima.is_reported ? (
                                                            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                                                                Selesai Laporan
                                                            </span>
                                                        ) : (
                                                            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
                                                                Belum Selesai
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3 text-right space-x-2">
                                                        {penerima.is_reported ? (
                                                            <button
                                                                type="button"
                                                                onClick={() => openViewReportModal(penerima)}
                                                                className="px-3 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-md text-xs font-semibold transition"
                                                            >
                                                                Lihat Laporan
                                                            </button>
                                                        ) : (
                                                            <button
                                                                type="button"
                                                                onClick={() => openFillReportModal(penerima)}
                                                                className="px-3 py-1.5 bg-indigo-600 text-white hover:bg-indigo-700 rounded-md text-xs font-semibold transition"
                                                            >
                                                                Isi Laporan
                                                            </button>
                                                        )}
                                                        <button
                                                            type="button"
                                                            onClick={() => removePenerima(penerima.id)}
                                                            className="px-2.5 py-1.5 bg-red-50 text-red-700 hover:bg-red-100 rounded-md text-xs font-semibold transition"
                                                        >
                                                            Buang
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="px-6 py-3 bg-gray-50 border-t flex justify-end">
                            <button
                                type="button"
                                onClick={() => setShowPenerimaModal(false)}
                                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg text-sm font-medium"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL 3: Isi Laporan (with visible backend validation alert) */}
            {showFillReportModal && selectedPenerima && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
                        <div className="px-6 py-4 border-b flex justify-between items-center">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">Isi Laporan Penyerahan</h3>
                                <p className="text-xs text-gray-500">{selectedPenerima.penduduk?.nama}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowFillReportModal(false)}
                                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
                            >
                                &times;
                            </button>
                        </div>
                        <form onSubmit={submitReport} className="p-6 space-y-4">
                            {Object.keys(reportForm.errors).length > 0 && (
                                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 space-y-1">
                                    {Object.values(reportForm.errors).map((err, i) => (
                                        <p key={i}>• {err}</p>
                                    ))}
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                                        Tarikh Diberi
                                    </label>
                                    <input
                                        type="date"
                                        required
                                        value={reportForm.data.tarikh_diberi}
                                        onChange={(e) => reportForm.setData('tarikh_diberi', e.target.value)}
                                        className="w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                                        Masa Diberi
                                    </label>
                                    <input
                                        type="time"
                                        required
                                        value={reportForm.data.masa_diberi}
                                        onChange={(e) => reportForm.setData('masa_diberi', e.target.value)}
                                        className="w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                                    Lokasi / Alamat
                                </label>
                                <textarea
                                    rows="2"
                                    required
                                    value={reportForm.data.lokasi_alamat}
                                    onChange={(e) => reportForm.setData('lokasi_alamat', e.target.value)}
                                    className="w-full rounded-lg border-gray-300 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                                    Gambar Bukti (Maksimum 3 gambar, 4 MB setiap satu)
                                </label>
                                <input
                                    type="file"
                                    multiple
                                    accept="image/*"
                                    onChange={(e) =>
                                        reportForm.setData('gambar', Array.from(e.target.files).slice(0, 3))
                                    }
                                    className="w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-3 file:rounded-md file:border-0 file:bg-indigo-50 file:text-indigo-700 file:font-semibold"
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowFillReportModal(false)}
                                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={reportForm.processing}
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700"
                                >
                                    Simpan Laporan
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 4: Lihat Laporan (Read-Only View) */}
            {showViewReportModal && selectedPenerima && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden">
                        <div className="px-6 py-4 border-b flex justify-between items-center">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">
                                    Laporan Penyerahan Bantuan
                                </h3>
                                <p className="text-sm text-gray-500">
                                    {selectedPenerima.penduduk?.nama} ({selectedPenerima.penduduk?.no_ic})
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowViewReportModal(false)}
                                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
                            >
                                &times;
                            </button>
                        </div>

                        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg border">
                                <div>
                                    <span className="text-xs font-semibold text-gray-500 uppercase">
                                        Tarikh Diberi
                                    </span>
                                    <p className="text-sm font-medium text-gray-900">
                                        {selectedPenerima.tarikh_diberi || '-'}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-xs font-semibold text-gray-500 uppercase">
                                        Masa Diberi
                                    </span>
                                    <p className="text-sm font-medium text-gray-900">
                                        {selectedPenerima.masa_diberi || '-'}
                                    </p>
                                </div>
                                <div className="sm:col-span-2">
                                    <span className="text-xs font-semibold text-gray-500 uppercase">
                                        Lokasi / Alamat
                                    </span>
                                    <p className="text-sm font-medium text-gray-900">
                                        {selectedPenerima.lokasi_alamat || '-'}
                                    </p>
                                </div>
                            </div>

                            <div>
                                <span className="text-xs font-semibold text-gray-500 uppercase block mb-2">
                                    Bukti Gambar Penyerahan
                                </span>
                                {Array.isArray(selectedPenerima.gambar) && selectedPenerima.gambar.length > 0 ? (
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                        {selectedPenerima.gambar.map((imgPath, index) => (
                                            <a
                                                key={index}
                                                href={`/storage/${imgPath}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="block rounded-lg overflow-hidden border hover:opacity-90 transition"
                                            >
                                                <img
                                                    src={`/storage/${imgPath}`}
                                                    alt={`Bukti ${index + 1}`}
                                                    className="w-full h-36 object-cover"
                                                />
                                            </a>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-gray-500 italic">
                                        Tiada gambar bukti dimuat naik.
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="px-6 py-3 bg-gray-50 border-t flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setShowViewReportModal(false);
                                    openFillReportModal(selectedPenerima);
                                }}
                                className="px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-lg text-sm font-semibold"
                            >
                                Kemaskini Laporan
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowViewReportModal(false)}
                                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg text-sm font-medium"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </SidebarLayout>
    );
}
