@component('mail::message')

# Bonjour {{ $recipientName ? $recipientName : '' }} !

Vous avez ete invite a participer au sondage suivant :

## {{ $survey->title }}

@if($survey->description)
{{ $survey->description }}
@endif

Ce sondage est **anonyme** et ne prend que quelques minutes.

@component('mail::button', ['url' => $publicUrl, 'color' => 'primary'])
Repondre au sondage
@endcomponent

@if($survey->closes_at)
Ce sondage est disponible jusqu'au **{{ \Carbon\Carbon::parse($survey->closes_at)->format('d/m/Y') }}**.
@endif

Merci pour votre participation !

**L'equipe {{ config('app.name') }}**

@endcomponent