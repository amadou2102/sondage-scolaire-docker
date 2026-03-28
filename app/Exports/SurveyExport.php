namespace App\Exports;

use App\Models\Survey;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;

class SurveyExport implements FromCollection, WithHeadings
{
    protected $survey;

    public function __construct(Survey $survey) {
        $this->survey = $survey;
    }

    public function collection() {
        // On récupère toutes les réponses liées aux questions de ce sondage
        return $this->survey->sections->flatMap->questions->flatMap->responses->map(function($response) {
            return [
                'Question' => $response->question->label,
                'Réponse' => $response->value,
                'Date' => $response->created_at->format('d/m/Y H:i'),
            ];
        });
    }

    public function headings(): array {
        return ['Question', 'Valeur de la réponse', 'Date de soumission'];
    }
}