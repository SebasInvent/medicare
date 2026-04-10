'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  FileText, 
  Calendar, 
  User, 
  ChevronRight,
  Download,
  Filter,
  Search,
  Stethoscope,
  Pill,
  TestTube,
  Heart,
  Brain,
  Activity
} from 'lucide-react';
import { API_URL } from '@/lib/api';

interface HistoryItem {
  id: string;
  type: 'consultation' | 'lab' | 'prescription' | 'imaging';
  title: string;
  doctor?: string;
  specialty?: string;
  date: string;
  summary?: string;
  status: 'completed' | 'pending' | 'cancelled';
}

type FilterType = 'all' | 'consultation' | 'lab' | 'prescription' | 'imaging';

export default function HistorialPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));

    const mockHistory: HistoryItem[] = [
      {
        id: '1',
        type: 'consultation',
        title: 'Consulta Medicina General',
        doctor: 'Dr. Carlos Mendoza',
        specialty: 'Medicina General',
        date: '2026-04-05',
        summary: 'Control de rutina. Paciente en buen estado general.',
        status: 'completed',
      },
      {
        id: '2',
        type: 'lab',
        title: 'Hemograma Completo',
        date: '2026-04-03',
        summary: 'Resultados dentro de parámetros normales.',
        status: 'completed',
      },
      {
        id: '3',
        type: 'prescription',
        title: 'Receta Médica',
        doctor: 'Dr. Carlos Mendoza',
        date: '2026-04-05',
        summary: 'Acetaminofén 500mg, Omeprazol 20mg',
        status: 'completed',
      },
      {
        id: '4',
        type: 'consultation',
        title: 'Consulta Cardiología',
        doctor: 'Dra. Ana García',
        specialty: 'Cardiología',
        date: '2026-03-28',
        summary: 'Evaluación cardiovascular. ECG normal.',
        status: 'completed',
      },
      {
        id: '5',
        type: 'imaging',
        title: 'Radiografía de Tórax',
        date: '2026-03-28',
        summary: 'Sin hallazgos patológicos.',
        status: 'completed',
      },
      {
        id: '6',
        type: 'lab',
        title: 'Perfil Lipídico',
        date: '2026-03-20',
        summary: 'Colesterol total: 185 mg/dL, LDL: 110 mg/dL',
        status: 'completed',
      },
      {
        id: '7',
        type: 'consultation',
        title: 'Consulta Neurología',
        doctor: 'Dr. Roberto Sánchez',
        specialty: 'Neurología',
        date: '2026-03-15',
        summary: 'Evaluación por cefalea. Se indica tratamiento.',
        status: 'completed',
      },
    ];

    setHistory(mockHistory);
    setIsLoading(false);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'consultation': return Stethoscope;
      case 'lab': return TestTube;
      case 'prescription': return Pill;
      case 'imaging': return Activity;
      default: return FileText;
    }
  };

  const getIconColor = (type: string) => {
    switch (type) {
      case 'consultation': return 'bg-blue-100 text-blue-600';
      case 'lab': return 'bg-purple-100 text-purple-600';
      case 'prescription': return 'bg-green-100 text-green-600';
      case 'imaging': return 'bg-orange-100 text-orange-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'consultation': return 'Consulta';
      case 'lab': return 'Laboratorio';
      case 'prescription': return 'Receta';
      case 'imaging': return 'Imagen';
      default: return 'Otro';
    }
  };

  const filteredHistory = history.filter(item => {
    const matchesFilter = filter === 'all' || item.type === filter;
    const matchesSearch = searchQuery === '' || 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.doctor?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.summary?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const filterOptions: { value: FilterType; label: string }[] = [
    { value: 'all', label: 'Todos' },
    { value: 'consultation', label: 'Consultas' },
    { value: 'lab', label: 'Laboratorio' },
    { value: 'prescription', label: 'Recetas' },
    { value: 'imaging', label: 'Imágenes' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-amber-500 px-6 pt-12 pb-6">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => router.back()} className="p-2 bg-white/20 rounded-full">
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <h1 className="text-xl font-bold text-white">Historial Médico</h1>
        </div>
        <p className="text-orange-100">Tu historial de consultas y exámenes</p>
      </div>

      {/* Search */}
      <div className="px-6 py-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar en historial..."
            className="w-full pl-12 pr-4 py-3 bg-white rounded-xl border border-gray-200 focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="px-6 pb-4">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {filterOptions.map(option => (
            <button
              key={option.value}
              onClick={() => setFilter(option.value)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                filter === option.value
                  ? 'bg-orange-500 text-white'
                  : 'bg-white text-gray-600 border border-gray-200'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* History List */}
      <div className="px-6 pb-6">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-xl p-4 animate-pulse">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-200 rounded-xl" />
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No hay registros</h3>
            <p className="text-gray-500">No se encontraron registros con los filtros seleccionados.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredHistory.map(item => {
              const Icon = getIcon(item.type);
              return (
                <button
                  key={item.id}
                  onClick={() => {}}
                  className="w-full bg-white rounded-xl p-4 shadow-sm flex items-start gap-4 hover:shadow-md transition-shadow text-left"
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${getIconColor(item.type)}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${getIconColor(item.type)}`}>
                        {getTypeLabel(item.type)}
                      </span>
                    </div>
                    <h3 className="font-medium text-gray-900 truncate">{item.title}</h3>
                    {item.doctor && (
                      <p className="text-sm text-gray-500">{item.doctor}</p>
                    )}
                    {item.summary && (
                      <p className="text-sm text-gray-400 mt-1 line-clamp-2">{item.summary}</p>
                    )}
                    <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                      <Calendar className="w-3 h-3" />
                      <span>{new Date(item.date).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
