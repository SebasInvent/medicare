'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Video, 
  Phone, 
  User, 
  Clock,
  ChevronRight,
  Plus,
  Search
} from 'lucide-react';

interface Consultation {
  id: string;
  patientName: string;
  date: string;
  time: string;
  status: 'scheduled' | 'waiting' | 'in_progress' | 'completed';
  type: 'video' | 'audio';
}

export default function ConsultasPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');

  const consultations: Consultation[] = [
    { id: '1', patientName: 'Juan Pérez', date: 'Hoy', time: '10:30 AM', status: 'in_progress', type: 'video' },
    { id: '2', patientName: 'Carlos Ruiz', date: 'Hoy', time: '2:00 PM', status: 'scheduled', type: 'video' },
    { id: '3', patientName: 'María García', date: 'Ayer', time: '3:00 PM', status: 'completed', type: 'video' },
    { id: '4', patientName: 'Ana López', date: '15 Mar', time: '11:00 AM', status: 'completed', type: 'audio' },
  ];

  const activeConsultations = consultations.filter(c => c.status !== 'completed');
  const historyConsultations = consultations.filter(c => c.status === 'completed');

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'in_progress':
        return <span className="px-2 py-1 bg-green-500 text-white text-xs rounded-full animate-pulse">En curso</span>;
      case 'waiting':
        return <span className="px-2 py-1 bg-yellow-100 text-yellow-600 text-xs rounded-full">En espera</span>;
      case 'scheduled':
        return <span className="px-2 py-1 bg-blue-100 text-blue-600 text-xs rounded-full">Programada</span>;
      default:
        return <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">Completada</span>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-500 px-6 pt-12 pb-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold text-white">Consultas Virtuales</h1>
          <button className="p-2 bg-white/20 rounded-full">
            <Search className="w-5 h-5 text-white" />
          </button>
        </div>
        
        {/* Tabs */}
        <div className="flex bg-white/20 rounded-xl p-1">
          <button
            onClick={() => setActiveTab('active')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'active' 
                ? 'bg-white text-green-600' 
                : 'text-white'
            }`}
          >
            Activas ({activeConsultations.length})
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'history' 
                ? 'bg-white text-green-600' 
                : 'text-white'
            }`}
          >
            Historial ({historyConsultations.length})
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="px-6 py-4">
        {activeTab === 'active' && (
          <div className="space-y-3">
            {activeConsultations.length > 0 ? (
              activeConsultations.map((consultation) => (
                <div 
                  key={consultation.id}
                  className="bg-white rounded-xl p-4 shadow-sm"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className={`p-2 rounded-lg ${
                        consultation.type === 'video' ? 'bg-purple-100' : 'bg-blue-100'
                      }`}>
                        {consultation.type === 'video' 
                          ? <Video className="w-5 h-5 text-purple-600" />
                          : <Phone className="w-5 h-5 text-blue-600" />
                        }
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">{consultation.date}</p>
                        <p className="font-medium text-gray-800">{consultation.time}</p>
                      </div>
                    </div>
                    {getStatusBadge(consultation.status)}
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-gray-500" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-800">{consultation.patientName}</h3>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  </div>

                  {consultation.status === 'in_progress' && (
                    <button className="w-full mt-3 py-3 bg-green-500 text-white rounded-xl font-semibold flex items-center justify-center gap-2">
                      <Video className="w-5 h-5" />
                      Unirse a la Consulta
                    </button>
                  )}

                  {consultation.status === 'scheduled' && (
                    <button className="w-full mt-3 py-3 border border-green-500 text-green-600 rounded-xl font-semibold">
                      Iniciar Consulta
                    </button>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <Video className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No hay consultas activas</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-3">
            {historyConsultations.map((consultation) => (
              <div 
                key={consultation.id}
                className="bg-white rounded-xl p-4 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-gray-500" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-800">{consultation.patientName}</h3>
                    <p className="text-sm text-gray-500">{consultation.date} - {consultation.time}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* FAB */}
      <button 
        onClick={() => router.push('/consultas/nueva')}
        className="fixed bottom-24 right-6 w-14 h-14 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full shadow-lg flex items-center justify-center"
      >
        <Plus className="w-6 h-6 text-white" />
      </button>
    </div>
  );
}
