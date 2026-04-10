'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { 
  ArrowLeft, 
  User, 
  Phone, 
  Video, 
  Calendar,
  FileText,
  Heart,
  Activity,
  Pill,
  AlertTriangle,
  Clock,
  ChevronRight,
  Plus,
  Stethoscope
} from 'lucide-react';

interface Patient {
  id: string;
  name: string;
  documentNumber: string;
  age: number;
  gender: string;
  phone: string;
  email: string;
  bloodType: string;
  allergies: string[];
  conditions: string[];
  lastVisit: string;
}

interface Consultation {
  id: string;
  date: string;
  type: string;
  diagnosis: string;
  doctor: string;
}

interface Prescription {
  id: string;
  date: string;
  medication: string;
  dosage: string;
  status: 'active' | 'completed';
}

export default function PatientDetailPage() {
  const router = useRouter();
  const params = useParams();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [activeTab, setActiveTab] = useState<'info' | 'history' | 'prescriptions'>('info');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadPatient();
  }, [params.id]);

  const loadPatient = async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));

    const mockPatients: Record<string, Patient> = {
      '1': {
        id: '1',
        name: 'María García López',
        documentNumber: '1234567890',
        age: 45,
        gender: 'Femenino',
        phone: '+57 300 123 4567',
        email: 'maria.garcia@email.com',
        bloodType: 'O+',
        allergies: ['Penicilina', 'Mariscos'],
        conditions: ['Hipertensión', 'Diabetes Tipo 2'],
        lastVisit: 'Hoy',
      },
      '2': {
        id: '2',
        name: 'Juan Pérez Rodríguez',
        documentNumber: '0987654321',
        age: 32,
        gender: 'Masculino',
        phone: '+57 310 987 6543',
        email: 'juan.perez@email.com',
        bloodType: 'A+',
        allergies: [],
        conditions: [],
        lastVisit: 'Hace 2 días',
      },
      '3': {
        id: '3',
        name: 'Ana López Martínez',
        documentNumber: '1122334455',
        age: 28,
        gender: 'Femenino',
        phone: '+57 320 111 2233',
        email: 'ana.lopez@email.com',
        bloodType: 'B-',
        allergies: ['Aspirina'],
        conditions: ['Asma'],
        lastVisit: 'Hace 1 semana',
      },
    };

    setPatient(mockPatients[params.id as string] || mockPatients['1']);
    setIsLoading(false);
  };

  const consultations: Consultation[] = [
    { id: '1', date: '2026-04-09', type: 'Consulta General', diagnosis: 'Control de rutina - Sin novedades', doctor: 'Dr. Mendoza' },
    { id: '2', date: '2026-03-15', type: 'Seguimiento', diagnosis: 'Control de presión arterial', doctor: 'Dr. Mendoza' },
    { id: '3', date: '2026-02-20', type: 'Urgencia', diagnosis: 'Infección respiratoria aguda', doctor: 'Dra. García' },
  ];

  const prescriptions: Prescription[] = [
    { id: '1', date: '2026-04-09', medication: 'Losartán 50mg', dosage: '1 tableta cada 12 horas', status: 'active' },
    { id: '2', date: '2026-04-09', medication: 'Metformina 850mg', dosage: '1 tableta con desayuno y cena', status: 'active' },
    { id: '3', date: '2026-02-20', medication: 'Amoxicilina 500mg', dosage: '1 cápsula cada 8 horas por 7 días', status: 'completed' },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Paciente no encontrado</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-500 px-6 pt-12 pb-20">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => router.back()} className="p-2 bg-white/20 rounded-full">
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <h1 className="text-lg font-semibold text-white">Perfil del Paciente</h1>
        </div>
      </div>

      {/* Patient Card */}
      <div className="px-6 -mt-16">
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 bg-gradient-to-r from-green-400 to-emerald-500 rounded-2xl flex items-center justify-center flex-shrink-0">
              <User className="w-8 h-8 text-white" />
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-gray-900">{patient.name}</h2>
              <p className="text-gray-500">CC: {patient.documentNumber}</p>
              <div className="flex items-center gap-3 mt-2 text-sm text-gray-500">
                <span>{patient.age} años</span>
                <span>•</span>
                <span>{patient.gender}</span>
                <span>•</span>
                <span className="text-red-500 font-medium">{patient.bloodType}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-6">
            <button 
              onClick={() => router.push(`/consultas/nueva?patient=${patient.id}`)}
              className="flex items-center justify-center gap-2 py-3 bg-green-500 text-white rounded-xl font-medium"
            >
              <Video className="w-5 h-5" />
              Consulta
            </button>
            <button className="flex items-center justify-center gap-2 py-3 border border-green-500 text-green-600 rounded-xl font-medium">
              <Phone className="w-5 h-5" />
              Llamar
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-6 mt-6">
        <div className="flex bg-gray-100 rounded-xl p-1">
          {[
            { key: 'info', label: 'Información' },
            { key: 'history', label: 'Historial' },
            { key: 'prescriptions', label: 'Recetas' },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'bg-white text-green-600 shadow-sm'
                  : 'text-gray-500'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="px-6 mt-4">
        {activeTab === 'info' && (
          <div className="space-y-4">
            {/* Contact */}
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-3">Contacto</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Teléfono</span>
                  <span className="text-gray-900">{patient.phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Email</span>
                  <span className="text-gray-900">{patient.email}</span>
                </div>
              </div>
            </div>

            {/* Allergies */}
            {patient.allergies.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                  <h3 className="font-semibold text-red-700">Alergias</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {patient.allergies.map((allergy, i) => (
                    <span key={i} className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm">
                      {allergy}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Conditions */}
            {patient.conditions.length > 0 && (
              <div className="bg-white rounded-xl p-4 shadow-sm">
                <div className="flex items-center gap-2 mb-3">
                  <Heart className="w-5 h-5 text-purple-500" />
                  <h3 className="font-semibold text-gray-900">Condiciones Crónicas</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {patient.conditions.map((condition, i) => (
                    <span key={i} className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
                      {condition}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Last Visit */}
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-gray-400" />
                <span className="text-gray-500">Última visita:</span>
                <span className="font-medium text-gray-900">{patient.lastVisit}</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-3">
            {consultations.map(consultation => (
              <div key={consultation.id} className="bg-white rounded-xl p-4 shadow-sm">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Stethoscope className="w-5 h-5 text-green-500" />
                    <span className="font-medium text-gray-900">{consultation.type}</span>
                  </div>
                  <span className="text-sm text-gray-500">
                    {new Date(consultation.date).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-2">{consultation.diagnosis}</p>
                <p className="text-xs text-gray-400">{consultation.doctor}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'prescriptions' && (
          <div className="space-y-3">
            {prescriptions.map(prescription => (
              <div key={prescription.id} className="bg-white rounded-xl p-4 shadow-sm">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Pill className={`w-5 h-5 ${prescription.status === 'active' ? 'text-green-500' : 'text-gray-400'}`} />
                    <span className="font-medium text-gray-900">{prescription.medication}</span>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    prescription.status === 'active' 
                      ? 'bg-green-100 text-green-600' 
                      : 'bg-gray-100 text-gray-500'
                  }`}>
                    {prescription.status === 'active' ? 'Activa' : 'Completada'}
                  </span>
                </div>
                <p className="text-sm text-gray-600">{prescription.dosage}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(prescription.date).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
              </div>
            ))}

            <button className="w-full py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 flex items-center justify-center gap-2">
              <Plus className="w-5 h-5" />
              Nueva Receta
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
