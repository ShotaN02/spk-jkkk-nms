<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class SendOtpCode extends Notification
{
    use Queueable;

    public $code;

    public function __construct($code)
    {
        $this->code = $code;
    }

    public function via($notifiable): array
    {
        return ['mail'];
    }

    public function toMail($notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Your NMS Admin Verification Code')
            ->greeting('Hello Admin,')
            ->line("Your one-time authentication code is: **{$this->code}**")
            ->line('This code is valid for **3 minutes**.')
            ->line('If you did not request this code, please ignore this email.');
    }
}
