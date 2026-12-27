<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Pengumuman Aktiviti Komuniti</title>
</head>
<body style="font-family: Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px;">
    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; border: 1px solid #e2e8f0; overflow: hidden;">
        <div style="background-color: #4f46e5; padding: 20px 24px; text-align: center;">
            <h1 style="color: #ffffff; font-size: 20px; margin: 0;">SPK - JKKK Komuniti</h1>
            <p style="color: #c7d2fe; font-size: 13px; margin: 4px 0 0 0;">Pengumuman Aktiviti / Program Komuniti</p>
        </div>

        <div style="padding: 24px;">
            <p style="font-size: 14px; color: #334155;">Salam sejahtera, <strong>{{ $penduduk->nama }}</strong>,</p>
            <p style="font-size: 14px; color: #475569; line-height: 1.6;">
                Pihak Jawatankuasa Kemajuan dan Keselamatan Kampung (JKKK) ingin menjemput anda dan seisi keluarga untuk menghadiri program komuniti berikut:
            </p>

            <div style="background-color: #f1f5f9; border-left: 4px solid #4f46e5; border-radius: 4px; padding: 16px; margin: 20px 0;">
                <h2 style="font-size: 16px; color: #1e293b; margin: 0 0 10px 0;">{{ $aktiviti->nama }}</h2>
                <table style="width: 100%; font-size: 13px; color: #475569;">
                    <tr>
                        <td style="padding: 4px 0; width: 110px;"><strong>📅 Tarikh:</strong></td>
                        <td style="padding: 4px 0;">{{ \Carbon\Carbon::parse($aktiviti->tarikh)->translatedFormat('d F Y') }}</td>
                    </tr>
                    <tr>
                        <td style="padding: 4px 0;"><strong>⏰ Masa:</strong></td>
                        <td style="padding: 4px 0;">{{ substr($aktiviti->masa, 0, 5) }}</td>
                    </tr>
                    <tr>
                        <td style="padding: 4px 0;"><strong>📍 Lokasi:</strong></td>
                        <td style="padding: 4px 0;">{{ $aktiviti->lokasi }}</td>
                    </tr>
                    <tr>
                        <td style="padding: 4px 0;"><strong>🏷️ Yuran:</strong></td>
                        <td style="padding: 4px 0;">{{ $aktiviti->yuran > 0 ? 'RM ' . number_format($aktiviti->yuran, 2) : 'Percuma' }}</td>
                    </tr>
                    <tr>
                        <td style="padding: 4px 0;"><strong>📌 Status:</strong></td>
                        <td style="padding: 4px 0;">{{ $aktiviti->status }}</td>
                    </tr>
                </table>
            </div>

            @if($aktiviti->poster)
                <div style="text-align: center; margin: 20px 0;">
                    <img src="{{ url($aktiviti->poster) }}" alt="Poster Program" style="max-width: 100%; border-radius: 6px; border: 1px solid #cbd5e1;">
                </div>
            @endif

            <p style="font-size: 13px; color: #64748b; line-height: 1.5;">
                Penyertaan anda amat kami hargai bagi mengimarahkan program kampung kita. Sekiranya anda mempunyai sebarang pertanyaan, sila hubungi pihak biro berkaitan atau hadir terus ke Balai Raya.
            </p>
            <p style="font-size: 13px; color: #334155; margin-top: 24px;">
                Sekian, terima kasih.<br>
                <strong>Jawatankuasa SPK - JKKK</strong>
            </p>
        </div>
        <div style="background-color: #f8fafc; padding: 12px; text-align: center; font-size: 11px; color: #94a3b8; border-top: 1px solid #e2e8f0;">
            Emel ini dijana secara automatik oleh Sistem Pengurusan Komuniti (SPK JKKK).
        </div>
    </div>
</body>
</html>
