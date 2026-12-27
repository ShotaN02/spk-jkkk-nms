import { Head, Link } from '@inertiajs/react';
import SidebarLayout from '@/Layouts/SidebarLayout';

export default function Dashboard({
    stats = {},
    upcomingPrograms = [],
    activeBantuans = [],
    pendingRecipients = [],
}) {
    return (
        <SidebarLayout>
            <Head title="Papan Pemuka - SPK JKKK" />

            <div className="space-y-6">
                {/* Header & Quick Action Shortcuts */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Papan Pemuka Komuniti</h1>
                        <p className="text-sm text-gray-500">
                            Pusat pemantauan, statistik penduduk, dan pengurusan bantuan SPK - JKKK.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            href="/penduduk"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 shadow-xs hover:bg-gray-50 transition"
                        >
                            <UsersIcon className="h-4 w-4 text-gray-500" />
                            <span>+ Penduduk</span>
                        </Link>
                        <Link
                            href="/aktiviti"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 shadow-xs hover:bg-gray-50 transition"
                        >
                            <CalendarIcon className="h-4 w-4 text-indigo-500" />
                            <span>+ Program</span>
                        </Link>
                        <Link
                            href="/bantuan"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 transition"
                        >
                            <GiftIcon className="h-4 w-4 text-indigo-200" />
                            <span>+ Daftar Bantuan</span>
                        </Link>
                    </div>
                </div>

                {/* Section A: 4 Key Metric Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {/* Card 1: Total Penduduk */}
                    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-xs transition hover:shadow-md">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium uppercase tracking-wider text-gray-500">
                                Jumlah Penduduk
                            </span>
                            <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                                <UsersIcon className="h-5 w-5" />
                            </div>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl font-extrabold text-gray-900">
                                {Number(stats.total_penduduk ?? 0).toLocaleString()}
                            </span>
                            <span className="text-xs text-gray-500">jiwa</span>
                        </div>
                        <div className="mt-2 flex items-center text-xs text-emerald-600 font-medium">
                            <span>{stats.penduduk_active_rate ?? 100}% status aktif</span>
                        </div>
                    </div>

                    {/* Card 2: Program Bulan Ini */}
                    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-xs transition hover:shadow-md">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium uppercase tracking-wider text-gray-500">
                                Program Bulan Ini
                            </span>
                            <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                                <CalendarIcon className="h-5 w-5" />
                            </div>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl font-extrabold text-gray-900">
                                {stats.programs_this_month ?? 0}
                            </span>
                            <span className="text-xs text-gray-500">acara</span>
                        </div>
                        <div className="mt-2 flex items-center text-xs text-indigo-600 font-medium">
                            <Link href="/aktiviti" className="hover:underline">
                                Lihat takwim program &rarr;
                            </Link>
                        </div>
                    </div>

                    {/* Card 3: Bantuan Berjalan */}
                    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-xs transition hover:shadow-md">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium uppercase tracking-wider text-gray-500">
                                Bantuan Berjalan
                            </span>
                            <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
                                <GiftIcon className="h-5 w-5" />
                            </div>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl font-extrabold text-gray-900">
                                {stats.active_bantuan ?? 0}
                            </span>
                            <span className="text-xs text-gray-500">inisiatif</span>
                        </div>
                        <div className="mt-2 flex items-center text-xs text-emerald-600 font-medium">
                            <Link href="/bantuan" className="hover:underline">
                                Urus agihan bantuan &rarr;
                            </Link>
                        </div>
                    </div>

                    {/* Card 4: Laporan Tertunggak */}
                    <div className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-5 shadow-xs transition hover:shadow-md">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium uppercase tracking-wider text-amber-800">
                                Laporan Tertunggak
                            </span>
                            <div className="rounded-lg bg-amber-100 p-2 text-amber-700">
                                <AlertTriangleIcon className="h-5 w-5" />
                            </div>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl font-extrabold text-amber-900">
                                {stats.pending_reports ?? 0}
                            </span>
                            <span className="text-xs text-amber-700">penerima</span>
                        </div>
                        <div className="mt-2 flex items-center text-xs text-amber-800 font-semibold">
                            <span>Perlu muat naik bukti gambar</span>
                        </div>
                    </div>
                </div>

                {/* Section B: Middle Two-Column Grid */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Left: Program Akan Datang */}
                    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-xs lg:col-span-7 flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                                <div className="flex items-center gap-2">
                                    <ClockIcon className="h-4 w-4 text-indigo-600" />
                                    <h2 className="text-sm font-bold text-gray-900">Program Akan Datang</h2>
                                </div>
                                <Link
                                    href="/aktiviti"
                                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition"
                                >
                                    Semua Program
                                </Link>
                            </div>

                            <div className="mt-4 space-y-3">
                                {upcomingPrograms.length > 0 ? (
                                    upcomingPrograms.map((prog) => (
                                        <div
                                            key={prog.id}
                                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-gray-100 p-3 hover:border-indigo-100 hover:bg-indigo-50/20 transition"
                                        >
                                            <div className="space-y-1">
                                                <h3 className="text-xs font-bold text-gray-900 leading-snug">
                                                    {prog.nama}
                                                </h3>
                                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-gray-500">
                                                    <span>📅 {(prog.tarikh || '').substring(0, 10)}</span>
                                                    <span>⏰ {prog.masa ? prog.masa.substring(0, 5) : '-'}</span>
                                                    <span className="truncate max-w-[180px]">📍 {prog.lokasi}</span>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
                                                <span className="rounded bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-700">
                                                    {parseFloat(prog.yuran) > 0
                                                        ? `RM ${parseFloat(prog.yuran).toFixed(2)}`
                                                        : 'Percuma'}
                                                </span>
                                                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-blue-800">
                                                    {prog.status}
                                                </span>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="py-8 text-center text-xs text-gray-400">
                                        Tiada program dijadualkan dalam masa terdekat.
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="border-t border-gray-100 pt-3 mt-4 text-right">
                            <Link
                                href="/aktiviti"
                                className="text-xs font-medium text-gray-500 hover:text-indigo-600"
                            >
                                + Jadualkan program komuniti baharu
                            </Link>
                        </div>
                    </div>

                    {/* Right: Prestasi Agihan Bantuan */}
                    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-xs lg:col-span-5 flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                                <div className="flex items-center gap-2">
                                    <ClipboardCheckIcon className="h-4 w-4 text-emerald-600" />
                                    <h2 className="text-sm font-bold text-gray-900">Status Penyerahan Bantuan</h2>
                                </div>
                                <Link
                                    href="/bantuan"
                                    className="text-xs font-semibold text-emerald-600 hover:text-emerald-800 transition"
                                >
                                    Semua
                                </Link>
                            </div>

                            <div className="mt-4 space-y-4">
                                {activeBantuans.length > 0 ? (
                                    activeBantuans.map((bantuan) => (
                                        <div key={bantuan.id} className="space-y-1.5">
                                            <div className="flex items-center justify-between text-xs">
                                                <span
                                                    className="font-semibold text-gray-800 truncate max-w-[200px]"
                                                    title={bantuan.nama}
                                                >
                                                    {bantuan.nama}
                                                </span>
                                                <span className="font-mono text-gray-500 text-[11px]">
                                                    {bantuan.reported_count} / {bantuan.total_recipients} Penerima
                                                </span>
                                            </div>

                                            {/* Visual Progress Bar */}
                                            <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                                                <div
                                                    className={`h-full rounded-full transition-all duration-500 ${
                                                        bantuan.percentage === 100
                                                            ? 'bg-emerald-500'
                                                            : bantuan.percentage > 50
                                                            ? 'bg-indigo-500'
                                                            : 'bg-amber-500'
                                                    }`}
                                                    style={{ width: `${bantuan.percentage}%` }}
                                                />
                                            </div>

                                            <div className="flex items-center justify-between text-[10px] text-gray-400">
                                                <span>Jenis: {bantuan.jenis_bantuan}</span>
                                                <span className="font-semibold text-gray-600">
                                                    {bantuan.percentage}% Selesai Lapor
                                                </span>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="py-8 text-center text-xs text-gray-400">
                                        Tiada inisiatif bantuan aktif pada masa ini.
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="border-t border-gray-100 pt-3 mt-4 text-xs text-gray-500">
                            💡 Status bantuan boleh ditukar kepada <b>Complete</b> apabila semua penerima telah dimuat naik bukti penyerahan.
                        </div>
                    </div>
                </div>

                {/* Section C: Tindakan Segera (Laporan Tertunggak) */}
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-xs">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                        <div className="flex items-center gap-2">
                            <span className="flex h-2 w-2 rounded-full bg-amber-500" />
                            <h2 className="text-sm font-bold text-gray-900">
                                Tindakan Segera: Laporan Penyerahan Tertunggak
                            </h2>
                        </div>
                        <Link
                            href="/bantuan"
                            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition"
                        >
                            Buka Modul Bantuan &rarr;
                        </Link>
                    </div>

                    <div className="mt-4 overflow-x-auto">
                        <table className="w-full text-left text-xs text-gray-600">
                            <thead className="bg-gray-50 font-semibold uppercase tracking-wider text-gray-700">
                                <tr>
                                    <th className="py-3 px-4">Nama Penerima</th>
                                    <th className="py-3 px-4">No. IC</th>
                                    <th className="py-3 px-4">Program Bantuan</th>
                                    <th className="py-3 px-4">Status Laporan</th>
                                    <th className="py-3 px-4 text-center">Tindakan</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {pendingRecipients.length > 0 ? (
                                    pendingRecipients.map((item) => (
                                        <tr key={item.id} className="hover:bg-gray-50/75 transition">
                                            <td className="py-3 px-4 font-semibold text-gray-900">
                                                {item.penduduk?.nama || '-'}
                                            </td>
                                            <td className="py-3 px-4 font-mono text-[11px]">
                                                {item.penduduk?.no_ic || '-'}
                                            </td>
                                            <td className="py-3 px-4 text-gray-700">
                                                {item.bantuan?.nama || '-'}
                                            </td>
                                            <td className="py-3 px-4">
                                                <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-semibold text-amber-800">
                                                    Belum Lengkap
                                                </span>
                                            </td>
                                            <td className="py-3 px-4 text-center">
                                                <Link
                                                    href="/bantuan"
                                                    className="inline-flex items-center gap-1 rounded bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 transition"
                                                >
                                                    <span>Selesaikan Laporan</span>
                                                    <span aria-hidden="true">&rarr;</span>
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="py-6 text-center text-xs text-gray-400">
                                            Semua penerima bantuan aktif telah melengkapkan laporan penyerahan.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </SidebarLayout>
    );
}

/* ==================================================================== */
/* SVG ICONS                                                            */
/* ==================================================================== */
function UsersIcon(props) {
    return (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
    );
}

function CalendarIcon(props) {
    return (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
    );
}

function ClockIcon(props) {
    return (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
    );
}

function GiftIcon(props) {
    return (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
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

function ClipboardCheckIcon(props) {
    return (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
    );
}
