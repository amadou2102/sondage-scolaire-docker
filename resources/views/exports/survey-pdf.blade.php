<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: Arial, sans-serif; font-size: 13px; color: #1e293b; margin: 0; padding: 20px; }
        h1 { color: #1D4ED8; font-size: 22px; margin-bottom: 4px; }
        .subtitle { color: #64748b; font-size: 13px; margin-bottom: 20px; }
        .kpi-row { display: flex; gap: 12px; margin-bottom: 24px; }
        .kpi { flex: 1; background: #EFF6FF; border-radius: 8px; padding: 12px; text-align: center; }
        .kpi-value { font-size: 26px; font-weight: bold; color: #1D4ED8; }
        .kpi-label { font-size: 11px; color: #64748b; margin-top: 2px; }
        .question { margin-bottom: 20px; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; }
        .question-header { background: #F1F5F9; padding: 10px 14px; display: flex; justify-content: space-between; }
        .question-title { font-weight: bold; font-size: 13px; }
        .question-type { background: #1D4ED8; color: white; font-size: 10px; padding: 2px 8px; border-radius: 10px; }
        .question-body { padding: 12px 14px; }
        .option-row { margin-bottom: 8px; }
        .option-label { font-size: 12px; margin-bottom: 3px; display: flex; justify-content: space-between; }
        .progress-bg { background: #e2e8f0; border-radius: 4px; height: 8px; }
        .progress-fill { background: #1D4ED8; height: 8px; border-radius: 4px; }
        .average { font-size: 32px; font-weight: bold; color: #1D4ED8; }
        .response-item { background: #F8FAFC; border-radius: 4px; padding: 6px 10px; margin-bottom: 6px; font-size: 12px; }
        .footer { margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 10px; color: #94a3b8; font-size: 11px; text-align: center; }
        table { width: 100%; border-collapse: collapse; }
    </style>
</head>
<body>

    <h1>{{ $survey->title }}</h1>
    <div class="subtitle">
        {{ $survey->description }} — Rapport genere le {{ $date }}
    </div>

    <!-- KPIs -->
    <table style="margin-bottom:24px">
        <tr>
            <td style="width:25%;padding:8px;background:#EFF6FF;border-radius:8px;text-align:center">
                <div style="font-size:26px;font-weight:bold;color:#1D4ED8">{{ $totalSessions }}</div>
                <div style="font-size:11px;color:#64748b">Reponses totales</div>
            </td>
            <td style="width:5%"></td>
            <td style="width:25%;padding:8px;background:#F0FDF4;border-radius:8px;text-align:center">
                <div style="font-size:26px;font-weight:bold;color:#15803D">{{ count($stats) }}</div>
                <div style="font-size:11px;color:#64748b">Questions</div>
            </td>
            <td style="width:5%"></td>
            <td style="width:25%;padding:8px;background:#FFFBEB;border-radius:8px;text-align:center">
                <div style="font-size:26px;font-weight:bold;color:#D97706">{{ $survey->sections->count() }}</div>
                <div style="font-size:11px;color:#64748b">Sections</div>
            </td>
            <td style="width:5%"></td>
            <td style="width:25%;padding:8px;background:#FEF2F2;border-radius:8px;text-align:center">
                <div style="font-size:26px;font-weight:bold;color:#DC2626">
                    {{ $survey->status === 'active' ? 'Actif' : 'Ferme' }}
                </div>
                <div style="font-size:11px;color:#64748b">Statut</div>
            </td>
        </tr>
    </table>

    <!-- Questions -->
    @foreach($stats as $index => $stat)
    <div class="question">
        <div class="question-header">
            <span class="question-title">{{ $index + 1 }}. {{ $stat['label'] }}</span>
            <span class="question-type">{{ $stat['type'] }}</span>
        </div>
        <div class="question-body">

            @if(in_array($stat['type'], ['single_choice', 'multiple_choice']))
                @foreach($stat['data'] as $d)
                <div class="option-row">
                    <div class="option-label">
                        <span>{{ $d['label'] }}</span>
                        <span>{{ $d['count'] }} rep. ({{ $d['percentage'] }}%)</span>
                    </div>
                    <div class="progress-bg">
                        <div class="progress-fill" style="width:{{ $d['percentage'] }}%"></div>
                    </div>
                </div>
                @endforeach

            @elseif(in_array($stat['type'], ['likert', 'rating', 'nps', 'number']))
                <div style="text-align:center;padding:10px 0">
                    <div class="average">{{ $stat['average'] }}</div>
                    <div style="color:#64748b;font-size:12px">Moyenne — {{ $stat['count'] }} reponse(s)</div>
                </div>

            @elseif(in_array($stat['type'], ['short_text', 'long_text']))
                @if(!empty($stat['responses']))
                    @foreach($stat['responses'] as $r)
                    <div class="response-item">{{ $r }}</div>
                    @endforeach
                @else
                    <p style="color:#94a3b8;font-size:12px">Aucune reponse textuelle.</p>
                @endif
            @endif

        </div>
    </div>
    @endforeach

    <div class="footer">
        Application Sondage Scolaire — {{ $date }}
    </div>

</body>
</html>