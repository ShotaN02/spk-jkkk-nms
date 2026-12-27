<?php

use App\Http\Controllers\AktivitiController;
use App\Http\Controllers\Auth\AdminLoginController;
use App\Http\Controllers\BantuanController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PendudukController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
*/

Route::get('/', function () {
    return redirect()->route('login');
});

// Authentication Routes
Route::get('/login', [AdminLoginController::class, 'create'])->name('login');
Route::post('/login', [AdminLoginController::class, 'store']);
Route::post('/register', [AdminLoginController::class, 'register'])->name('register');
Route::get('/verify-otp', [AdminLoginController::class, 'showVerifyOtp'])->name('otp.verify');
Route::post('/verify-otp', [AdminLoginController::class, 'verifyOtp']);
Route::post('/resend-otp', [AdminLoginController::class, 'resendOtp'])->name('otp.resend');

// Protected Routes (Authenticated Committee / Admins)
Route::middleware('auth')->group(function () {

    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Penduduk (Villager Management)
    Route::get('/penduduk', [PendudukController::class, 'index'])->name('penduduk.index');
    Route::post('/penduduk', [PendudukController::class, 'store'])->name('penduduk.store');
    Route::put('/penduduk/{penduduk}', [PendudukController::class, 'update'])->name('penduduk.update');
    Route::delete('/penduduk/{penduduk}', [PendudukController::class, 'destroy'])->name('penduduk.destroy');

    // Aktiviti (Activity & Event Management)
    Route::get('/aktiviti', [AktivitiController::class, 'index'])->name('aktiviti.index');
    Route::post('/aktiviti', [AktivitiController::class, 'store'])->name('aktiviti.store');
    Route::match(['put', 'post'], '/aktiviti/{aktiviti}', [AktivitiController::class, 'update'])->name('aktiviti.update');
    Route::delete('/aktiviti/{aktiviti}', [AktivitiController::class, 'destroy'])->name('aktiviti.destroy');
    Route::post('/aktiviti/{aktiviti}/send-announcement', [AktivitiController::class, 'sendAnnouncement'])->name('aktiviti.sendAnnouncement');

    // Bantuan (Welfare & Aid Management)
    Route::get('/bantuan', [BantuanController::class, 'index'])->name('bantuan.index');
    Route::post('/bantuan', [BantuanController::class, 'store'])->name('bantuan.store');
    Route::put('/bantuan/{bantuan}', [BantuanController::class, 'update'])->name('bantuan.update');
    Route::delete('/bantuan/{bantuan}', [BantuanController::class, 'destroy'])->name('bantuan.destroy');
    Route::post('/bantuan/{bantuan}/penerima', [BantuanController::class, 'addPenerima'])->name('bantuan.penerima.add');
    Route::delete('/bantuan/penerima/{penerima}', [BantuanController::class, 'deletePenerima'])->name('bantuan.penerima.delete');
    Route::post('/bantuan/penerima/{penerima}/laporan', [BantuanController::class, 'saveLaporan'])->name('bantuan.penerima.laporan');

    // Aduan (Complaints Management)
    Route::get('/aduan', function () {
        return Inertia::render('Aduan/Index');
    })->name('aduan.index');

    // Logout
    Route::post('/logout', [AdminLoginController::class, 'destroy'])->name('logout');
});
