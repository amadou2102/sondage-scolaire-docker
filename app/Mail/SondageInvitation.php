<?php

namespace App\Mail;

use App\Models\Survey;
use App\Models\SurveyDistribution;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class SondageInvitation extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public Survey $survey,
        public string $token,
        public string $recipientName = '',
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Invitation - ' . $this->survey->title,
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'emails.sondage-invitation',
            with: [
                'survey'        => $this->survey,
                'publicUrl'     => url('/s/' . $this->token),
                'recipientName' => $this->recipientName,
            ],
        );
    }
}