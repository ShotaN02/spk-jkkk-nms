import { useEffect, useState } from 'react';
import { Head, useForm, router } from '@inertiajs/react';

export default function VerifyOtp() {
    const [timeLeft, setTimeLeft] = useState(180); // 3 minutes countdown
    const [resending, setResending] = useState(false);
    const [resendMessage, setResendMessage] = useState('');

    const { data, setData, post, processing, errors, clearErrors } = useForm({
        otp: '',
    });

    // Countdown Timer
    useEffect(() => {
        if (timeLeft <= 0) return;
        const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
        return () => clearInterval(timer);
    }, [timeLeft]);

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    // Auto-submit when 6 digits are typed
    const handleOtpChange = (e) => {
        const val = e.target.value.replace(/\D/g, '');
        clearErrors('otp');
        setData('otp', val);

        if (val.length === 6 && timeLeft > 0 && !processing) {
            post('/verify-otp', {
                preserveScroll: true,
            });
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/verify-otp', {
            preserveScroll: true,
        });
    };

    const handleResend = () => {
        setResending(true);
        setResendMessage('');

        router.post(
            '/resend-otp',
            {},
            {
                onSuccess: () => {
                    setTimeLeft(180);
                    setResendMessage('A new verification code has been sent to your email.');
                },
                onError: () => {
                    setResendMessage('Failed to resend code. Please try again.');
                },
                onFinish: () => {
                    setResending(false);
                },
            }
        );
    };

    return (
        <>
            <Head title="Verify OTP - NMS Portal" />

            <div className="flex h-screen w-full items-center justify-center bg-gray-100 p-4">
                <div className="w-full max-w-md rounded-xl bg-white p-8 text-center shadow-md">
                    <div className="mb-6">
                        <span className="font-mono text-xs uppercase tracking-wider text-gray-400">
                            TWO-FACTOR AUTHENTICATION
                        </span>
                        <h1 className="mt-1 text-2xl font-bold text-gray-900">
                            Enter Verification Code
                        </h1>
                        <p className="mt-2 text-sm text-gray-600">
                            We emailed a 6-digit verification code to your admin address.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <input
                                type="text"
                                inputMode="numeric"
                                pattern="[0-9]*"
                                maxLength="6"
                                value={data.otp}
                                placeholder="000000"
                                onChange={handleOtpChange}
                                className="block w-full rounded-md border border-gray-300 py-3 text-center font-mono text-2xl tracking-[0.5em] focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900"
                                required
                                autoFocus
                            />
                            {errors.otp && (
                                <p className="mt-2 text-xs font-medium text-red-600">
                                    {errors.otp}
                                </p>
                            )}
                        </div>

                        {/* Timer indicator */}
                        <div className="font-mono text-xs text-gray-500">
                            {timeLeft > 0 ? (
                                <span>
                                    Code expires in:{' '}
                                    <strong className="text-gray-900">
                                        {formatTime(timeLeft)}
                                    </strong>
                                </span>
                            ) : (
                                <span className="font-semibold text-red-500">
                                    Code expired! Please request a new code.
                                </span>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={processing || timeLeft === 0 || data.otp.length < 6}
                            className="w-full rounded-md bg-[#1a1a2e] px-5 py-3 text-xs font-bold uppercase tracking-widest text-white transition hover:bg-gray-900 disabled:opacity-50"
                        >
                            {processing ? 'Verifying...' : 'Verify Code'}
                        </button>
                    </form>

                    {resendMessage && (
                        <p className="mt-4 text-xs font-medium text-indigo-600">
                            {resendMessage}
                        </p>
                    )}

                    <div className="mt-6 border-t pt-4">
                        <button
                            type="button"
                            onClick={handleResend}
                            disabled={resending}
                            className="text-xs font-semibold text-indigo-600 transition hover:text-indigo-800 disabled:opacity-50"
                        >
                            {resending
                                ? 'Sending new code...'
                                : "Didn't receive code? Resend OTP"}
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}
