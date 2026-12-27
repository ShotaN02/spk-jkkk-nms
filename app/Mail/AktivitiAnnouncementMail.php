<?php

namespace App\Mail;

use App\Models\Aktiviti;
use App\Models\Penduduk;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class AktivitiAnnouncementMail extends Mailable
{
    use Queueable, SerializesModels;

    public Aktiviti $aktiviti;
    public Penduduk $penduduk;

    public function __construct(Aktiviti $aktiviti, Penduduk $penduduk)
    {
        $this->aktiviti = $aktiviti;
        $this->penduduk = $penduduk;
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Pengumuman Program Komuniti: ' . $this->aktiviti->nama,
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.aktiviti_announcement',
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
