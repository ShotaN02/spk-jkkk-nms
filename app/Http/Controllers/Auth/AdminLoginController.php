<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

class AdminLoginController extends Controller
{
    /**
     * Render Login / Register UI (Clears any active session)
     */
    public function create(Request $request)
    {
        if (Auth::check()) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }

        return Inertia::render('Auth/Login', [
            'status' => session('status'),
            'message' => session('message'),
        ]);
    }

    /**
     * Handle Admin Sign In -> Validates credentials, checks approval, generates OTP, and sends email.
     */
    public function store(Request $request)
    {
        $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required'],
        ]);

        $user = User::where('email', $request->email)->first();

        // 1. Verify credentials
        if (!$user || !Hash::check($request->password, $user->password)) {
            return back()->withErrors([
                'email' => 'The provided credentials do not match our records.',
            ]);
        }

        // 2. Block login if account is pending Admin approval
        if (!$user->is_approved) {
            return back()->withErrors([
                'email' => 'Your account is pending Admin approval. Please contact the administrator.',
            ]);
        }

        // Generate 6-digit OTP & set 3-minute expiration
        $otp = sprintf('%06d', mt_rand(100000, 999999));

        $user->forceFill([
            'otp_code' => (string) $otp,
            'otp_expires_at' => Carbon::now()->addMinutes(3),
        ])->save();

        // Send OTP email using PHPMailer
        $mailSent = $this->sendOtpViaPhpMailer($user->email, $user->name, $otp);

        if (!$mailSent) {
            return back()->withErrors([
                'email' => 'Failed to send OTP code. Please check your email configuration.',
            ]);
        }

        // Store user ID temporarily in session for OTP verification step
        $request->session()->put('otp_user_id', $user->id);

        return redirect()->route('otp.verify');
    }

    /**
     * Handle Admin/Moderator Sign Up
     */
    public function register(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        // 1. Create user with default moderator role & pending approval state
        User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => 'moderator',
            'is_approved' => false,
        ]);

        // 2. Wipe temporary session state to prevent auto-login interference
        $request->session()->forget('otp_user_id');
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        // 3. Redirect back to login with success flash message
        return redirect()->route('login')->with('message', 'Registration successful! Your account is pending Admin approval.');
    }

    /**
     * Render OTP Verification Screen
     */
    public function showVerifyOtp(Request $request)
    {
        if (!$request->session()->has('otp_user_id')) {
            return redirect()->route('login');
        }

        return Inertia::render('Auth/VerifyOtp');
    }

    /**
     * Handle OTP Submission & Final Authentication
     */
    public function verifyOtp(Request $request)
    {
        $request->validate([
            'otp' => 'required|string|size:6',
        ]);

        $userId = $request->session()->get('otp_user_id');

        if (!$userId) {
            return redirect()->route('login')->withErrors([
                'email' => 'Session expired. Please log in again.',
            ]);
        }

        $user = User::find($userId);

        if (!$user) {
            return redirect()->route('login')->withErrors([
                'email' => 'User account not found.',
            ]);
        }

        // Additional safeguard: Ensure approval flag wasn't revoked during OTP window
        if (!$user->is_approved) {
            $request->session()->forget('otp_user_id');
            return redirect()->route('login')->withErrors([
                'email' => 'Your account approval status has changed. Please contact Admin.',
            ]);
        }

        // Verify OTP code matches
        if ((string) $user->otp_code !== (string) trim($request->otp)) {
            return back()->withErrors([
                'otp' => 'Invalid verification code. Please check and try again.',
            ]);
        }

        // Verify expiration
        if ($user->otp_expires_at && Carbon::now()->greaterThan(Carbon::parse($user->otp_expires_at))) {
            return back()->withErrors([
                'otp' => 'Verification code has expired. Please request a new code.',
            ]);
        }

        // Clear OTP details after successful verification
        $user->forceFill([
            'otp_code' => null,
            'otp_expires_at' => null,
        ])->save();

        // 1. Remove temporary session key
        $request->session()->forget('otp_user_id');

        // 2. Log in the user
        Auth::login($user);

        // 3. Regenerate session ID so the authenticated state persists on /dashboard
        $request->session()->regenerate();

        return redirect()->route('dashboard');
    }

    /**
     * Resend OTP Code
     */
    public function resendOtp(Request $request)
    {
        $userId = $request->session()->get('otp_user_id');

        if (!$userId) {
            return redirect()->route('login')->withErrors([
                'email' => 'Session expired. Please log in again.',
            ]);
        }

        $user = User::find($userId);

        if (!$user) {
            return redirect()->route('login');
        }

        if (!$user->is_approved) {
            return redirect()->route('login')->withErrors([
                'email' => 'Your account is pending Admin approval.',
            ]);
        }

        $otp = sprintf('%06d', mt_rand(100000, 999999));

        $user->forceFill([
            'otp_code' => (string) $otp,
            'otp_expires_at' => Carbon::now()->addMinutes(3),
        ])->save();

        $mailSent = $this->sendOtpViaPhpMailer($user->email, $user->name, $otp);

        if (!$mailSent) {
            return back()->withErrors([
                'otp' => 'Failed to resend OTP email. Please try again later.',
            ]);
        }

        return back()->with('message', 'A new verification code has been sent to your email.');
    }

    /**
     * Logout Admin
     */
    public function destroy(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login');
    }

    /**
     * Helper Method to Send OTP using PHPMailer
     */
    private function sendOtpViaPhpMailer(string $toEmail, ?string $toName, string $otpCode): bool
    {
        $mail = new PHPMailer(true);

        try {
            // Server settings
            $mail->isSMTP();
            $mail->Host       = (string) config('mail.mailers.smtp.host', env('MAIL_HOST', 'smtp.gmail.com'));
            $mail->SMTPAuth   = true;
            $mail->Username   = (string) config('mail.mailers.smtp.username', env('MAIL_USERNAME'));
            $mail->Password   = (string) config('mail.mailers.smtp.password', env('MAIL_PASSWORD'));
            $mail->SMTPSecure = env('MAIL_ENCRYPTION') === 'tls' ? PHPMailer::ENCRYPTION_STARTTLS : PHPMailer::ENCRYPTION_SMTPS;
            $mail->Port       = (int) config('mail.mailers.smtp.port', env('MAIL_PORT', 587));

            // Recipients
            $mail->setFrom((string) env('MAIL_FROM_ADDRESS'), (string) env('MAIL_FROM_NAME', 'NMS Portal'));
            $mail->addAddress($toEmail, $toName ?? '');

            // Content
            $mail->isHTML(true);
            $mail->Subject = 'Your Verification Code - NMS Portal';
            $mail->Body    = "
                <div style='font-family: Arial, sans-serif; padding: 20px; background-color: #f4f4f4;'>
                    <div style='max-width: 500px; margin: 0 auto; background: #ffffff; padding: 30px; border-radius: 8px;'>
                        <h2 style='color: #333; text-align: center;'>Two-Factor Authentication</h2>
                        <p style='color: #666;'>Hello " . htmlspecialchars($toName ?? 'User') . ",</p>
                        <p style='color: #666;'>Your verification code for logging into NMS Portal is:</p>
                        <div style='text-align: center; margin: 25px 0;'>
                            <span style='font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #1a1a2e; background: #f0f0f5; padding: 10px 20px; border-radius: 6px; border: 1px solid #ddd;'>{$otpCode}</span>
                        </div>
                        <p style='color: #999; font-size: 12px; text-align: center;'>This code will expire in 3 minutes. If you did not request this, please ignore this email.</p>
                    </div>
                </div>
            ";
            $mail->AltBody = "Hello " . ($toName ?? 'User') . ",\n\nYour verification code is: {$otpCode}\n\nThis code expires in 3 minutes.";

            $mail->send();
            return true;
        } catch (Exception $e) {
            Log::error("PHPMailer Error: {$mail->ErrorInfo}");
            return false;
        }
    }
}
