'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Search, 
  Filter, 
  User, 
  ChevronRight,
  Calendar,
  AlertTriangle,
  Clock
} from 'lucide-react';

interface Patient {
  id: string;
  name: string;
  documentNumber: string;
  age: number;
  lastVisit?: string;
  hasAlert?: boolean;
  alertType?: string;
}

export default function PacientesPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const patients: Patient[] = [
    { id: '1', name: 'María García López', documentNumber: '1234567890', age: 45, lastVisit: 'Hoy', hasAlert: true, alertType: 'Triage Alto' },
    { id: '2', name: 'Juan Pérez Rodríguez', documentNumber: '0987654321', age: 32, lastVisit: 'Hace 2 días' },
    { id: '3', name: 'Ana López Martínez', documentNumber: '1122334455', age: 28, lastVisit: 'Hace 1 semana' },
    { id: '4', name: 'Carlos Ruiz Sánchez', documentNumber: '5544332211', age: 55, lastVisit: 'Hace 2 semanas', hasAlert: true, alertType: 'Seguimiento' },
    { id: '5', name: 'Laura Martínez Gómez', documentNumber: '6677889900', age: 38, lastVisit: 'Hace 1 mes' },
  ];

  const filteredPatients = patients.filter(
    p => p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
         p.documentNumber.includes(searchQuery)
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-500 px-6 pt-12 pb-6">
        <h1 className="text-xl font-bold text-white mb-4">Mis Pacientes</h1>
        
        {/* Search */}
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por nombre o documento..."
              className="w-full pl-10 pr-4 py-3 bg-white rounded-xl focus:ring-2 focus:ring-green-300"
            />
          </div>
          <button className="p-3 bg-white rounded-xl">
            <Filter className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Patient List */}
      <div className="px-6 py-4">
        <p className="text-sm text-gray-500 mb-3">
          {filteredPatients.length} pacientes encontrados
        </p>
        
        <div className="space-y-3">
          {filteredPatients.map((patient) => (
            <button
              key={patient.id}
              onClick={() => router.push(`/pacientes/${patient.id}`)}
              className="w-full bg-white rounded-xl p-4 shadow-sm text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
                  <User className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-800">{patient.name}</h3>
                    {patient.hasAlert && (
                      <span className="px-2 py-0.5 bg-orange-100 text-orange-600 text-xs rounded-full">
                        {patient.alertType}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500">CC: {patient.documentNumber}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-gray-400">{patient.age} años</span>
                    {patient.lastVisit && (
                      <span className="flex items-center gap-1 text-xs text-gray-400">
                        <Clock className="w-3 h-3" />
                        {patient.lastVisit}
                      </span>
                    )}
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
