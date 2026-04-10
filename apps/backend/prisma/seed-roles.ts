/**
 * seed-roles.ts
 * 
 * Crea usuarios de prueba para TODOS los roles activos del sistema.
 * Juan Sebastian Garzon Martinez = único SUPER_ADMIN.
 * Cada usuario tiene perfil dual (Practitioner + Patient).
 * 
 * Ejecutar: npx tsx prisma/seed-roles.ts
 */
import { PrismaClient, DocumentType } from '@prisma/client';

const prisma = new PrismaClient();

// ====== DEFINICIÓN DE USUARIOS DE PRUEBA ======
const testUsers = [
  // --- Nivel 1: Superintendencia y Sistema ---
  // SUPER_ADMIN → Juan Sebastian Garzon Martinez (ya existe, se actualiza)
  {
    role: 'SUPERINTENDENTE',
    firstName: 'Ricardo',
    lastName: 'Vargas Lleras',
    docNumber: '1010100001',
    email: 'ricardo.vargas@supersalud.gov.co',
    specialty: 'Superintendencia Nacional',
    licensePrefix: 'SUP',
  },
  {
    role: 'AUDITOR_IA',
    firstName: 'Carolina',
    lastName: 'Mesa Restrepo',
    docNumber: '1010100002',
    email: 'carolina.mesa@medicare.ai',
    specialty: 'Auditoría IA',
    licensePrefix: 'AIA',
  },
  {
    role: 'SOPORTE_TECNICO',
    firstName: 'Andrés',
    lastName: 'Pineda Castro',
    docNumber: '1010100003',
    email: 'andres.pineda@medicare.ai',
    specialty: 'Soporte Técnico',
    licensePrefix: 'SOP',
  },

  // --- Nivel 2: ADRES ---
  {
    role: 'ADMIN_ADRES_NACIONAL',
    firstName: 'Gloria',
    lastName: 'Ramírez Soto',
    docNumber: '1010200001',
    email: 'gloria.ramirez@adres.gov.co',
    specialty: 'ADRES Nacional',
    licensePrefix: 'ADN',
  },
  {
    role: 'ADMIN_ADRES_REGIONAL',
    firstName: 'Hernando',
    lastName: 'Ospina Mejía',
    docNumber: '1010200002',
    email: 'hernando.ospina@adres.gov.co',
    specialty: 'ADRES Regional Antioquia',
    licensePrefix: 'ADR',
  },

  // --- Nivel 3: CAP ---
  {
    role: 'DIRECTOR_CAP',
    firstName: 'Martha',
    lastName: 'López Henao',
    docNumber: '1010300001',
    email: 'martha.lopez@cap-suba.gov.co',
    specialty: 'Dirección CAP',
    licensePrefix: 'DCP',
  },
  {
    role: 'MEDICO_CAP',
    firstName: 'Carlos',
    lastName: 'Mendoza Ríos',
    docNumber: '1010300002',
    email: 'carlos.mendoza@cap-suba.gov.co',
    specialty: 'Medicina General',
    licensePrefix: 'MCP',
  },
  {
    role: 'ODONTOLOGO_CAP',
    firstName: 'Valentina',
    lastName: 'Torres Castaño',
    docNumber: '1010300003',
    email: 'valentina.torres@cap-suba.gov.co',
    specialty: 'Odontología General',
    licensePrefix: 'OCP',
  },
  {
    role: 'ENFERMERO_CAP',
    firstName: 'Diana',
    lastName: 'Salazar Ortiz',
    docNumber: '1010300004',
    email: 'diana.salazar@cap-suba.gov.co',
    specialty: 'Enfermería',
    licensePrefix: 'ECP',
  },
  {
    role: 'AUXILIAR_ENFERMERIA_CAP',
    firstName: 'Liliana',
    lastName: 'Gómez Parra',
    docNumber: '1010300005',
    email: 'liliana.gomez@cap-suba.gov.co',
    specialty: 'Auxiliar Enfermería',
    licensePrefix: 'AEC',
  },
  {
    role: 'VACUNADOR_CAP',
    firstName: 'Fernando',
    lastName: 'Cárdenas Ruiz',
    docNumber: '1010300006',
    email: 'fernando.cardenas@cap-suba.gov.co',
    specialty: 'Vacunación',
    licensePrefix: 'VCP',
  },
  {
    role: 'PROMOTOR_SALUD',
    firstName: 'Rosa',
    lastName: 'Martínez Díaz',
    docNumber: '1010300007',
    email: 'rosa.martinez@cap-suba.gov.co',
    specialty: 'Promoción de Salud',
    licensePrefix: 'PSC',
  },
  {
    role: 'CAMINANTE_CAP',
    firstName: 'Jorge',
    lastName: 'Herrera Vásquez',
    docNumber: '1010300008',
    email: 'jorge.herrera@cap-suba.gov.co',
    specialty: 'Trabajo Comunitario',
    licensePrefix: 'CMC',
  },
  {
    role: 'ADMINISTRATIVO_CAP',
    firstName: 'Paola',
    lastName: 'Cifuentes Luna',
    docNumber: '1010300009',
    email: 'paola.cifuentes@cap-suba.gov.co',
    specialty: 'Administración',
    licensePrefix: 'ACC',
  },
  {
    role: 'GESTOR_CITAS_CAP',
    firstName: 'Sergio',
    lastName: 'Rincón Agudelo',
    docNumber: '1010300010',
    email: 'sergio.rincon@cap-suba.gov.co',
    specialty: 'Gestión de Citas',
    licensePrefix: 'GCC',
  },

  // --- Nivel 4: IPS ---
  {
    role: 'DIRECTOR_IPS',
    firstName: 'Alberto',
    lastName: 'Uribe Echeverri',
    docNumber: '1010400001',
    email: 'alberto.uribe@hospital-central.gov.co',
    specialty: 'Dirección Hospitalaria',
    licensePrefix: 'DIP',
  },
  {
    role: 'ESPECIALISTA_IPS',
    firstName: 'Mónica',
    lastName: 'Arango Betancur',
    docNumber: '1010400002',
    email: 'monica.arango@hospital-central.gov.co',
    specialty: 'Cardiología',
    licensePrefix: 'EIP',
  },
  {
    role: 'URGENCIAS_IPS',
    firstName: 'Pedro',
    lastName: 'Navarro Quintero',
    docNumber: '1010400003',
    email: 'pedro.navarro@hospital-central.gov.co',
    specialty: 'Medicina de Urgencias',
    licensePrefix: 'UIP',
  },
  {
    role: 'CIRUJANO_IPS',
    firstName: 'Roberto',
    lastName: 'Jaramillo Correa',
    docNumber: '1010400004',
    email: 'roberto.jaramillo@hospital-central.gov.co',
    specialty: 'Cirugía General',
    licensePrefix: 'CIP',
  },
  {
    role: 'ANESTESIOLOGO_IPS',
    firstName: 'Claudia',
    lastName: 'Peña Moreno',
    docNumber: '1010400005',
    email: 'claudia.pena@hospital-central.gov.co',
    specialty: 'Anestesiología',
    licensePrefix: 'ANI',
  },
  {
    role: 'NUTRICIONISTA_IPS',
    firstName: 'Natalia',
    lastName: 'Duque Sierra',
    docNumber: '1010400006',
    email: 'natalia.duque@hospital-central.gov.co',
    specialty: 'Nutrición Clínica',
    licensePrefix: 'NIP',
  },
  {
    role: 'PSICOLOGO_IPS',
    firstName: 'Alejandro',
    lastName: 'Castaño Vélez',
    docNumber: '1010400007',
    email: 'alejandro.castano@hospital-central.gov.co',
    specialty: 'Psicología Clínica',
    licensePrefix: 'PIP',
  },
  {
    role: 'FISIOTERAPEUTA_IPS',
    firstName: 'Laura',
    lastName: 'Bermúdez Gallo',
    docNumber: '1010400008',
    email: 'laura.bermudez@hospital-central.gov.co',
    specialty: 'Fisioterapia',
    licensePrefix: 'FIP',
  },
  {
    role: 'TRABAJO_SOCIAL_IPS',
    firstName: 'Sandra',
    lastName: 'Arias Montes',
    docNumber: '1010400009',
    email: 'sandra.arias@hospital-central.gov.co',
    specialty: 'Trabajo Social',
    licensePrefix: 'TSI',
  },
  {
    role: 'TECNICO_LABORATORIO_IPS',
    firstName: 'Luis',
    lastName: 'Ochoa Zapata',
    docNumber: '1010400010',
    email: 'luis.ochoa@hospital-central.gov.co',
    specialty: 'Laboratorio Clínico',
    licensePrefix: 'TLI',
  },
  {
    role: 'TECNICO_RAYOS_X_IPS',
    firstName: 'María',
    lastName: 'Giraldo Londoño',
    docNumber: '1010400011',
    email: 'maria.giraldo@hospital-central.gov.co',
    specialty: 'Imágenes Diagnósticas',
    licensePrefix: 'TRI',
  },
  {
    role: 'TECNICO_SISTEMAS_IPS',
    firstName: 'Daniel',
    lastName: 'Rojas Cadavid',
    docNumber: '1010400012',
    email: 'daniel.rojas@hospital-central.gov.co',
    specialty: 'Sistemas / TI',
    licensePrefix: 'TSS',
  },
  {
    role: 'FARMACIA_IPS',
    firstName: 'Camila',
    lastName: 'Zuluaga Posada',
    docNumber: '1010400013',
    email: 'camila.zuluaga@hospital-central.gov.co',
    specialty: 'Farmacia',
    licensePrefix: 'FAI',
  },

  // --- Nivel 5: Gestores ---
  {
    role: 'GESTOR_ADMINISTRATIVO',
    firstName: 'Javier',
    lastName: 'Escobar Toro',
    docNumber: '1010500001',
    email: 'javier.escobar@gestora-salud.com',
    specialty: 'Gestión Administrativa',
    licensePrefix: 'GAD',
  },

  // --- Nivel 6: Medicare IA ---
  {
    role: 'MEDICO_TELEHEALTH',
    firstName: 'Sofía',
    lastName: 'Cano Restrepo',
    docNumber: '1010600001',
    email: 'sofia.cano@medicare.ai',
    specialty: 'Telemedicina General',
    licensePrefix: 'MTH',
  },
  {
    role: 'TRIAGISTA_IA',
    firstName: 'Miguel',
    lastName: 'Valencia Osorio',
    docNumber: '1010600002',
    email: 'miguel.valencia@medicare.ai',
    specialty: 'Triage IA',
    licensePrefix: 'TIA',
  },

  // --- Nivel 7: Pacientes y Cuidadores ---
  {
    role: 'PACIENTE',
    firstName: 'Ana',
    lastName: 'Rodríguez Pérez',
    docNumber: '1010700001',
    email: 'ana.rodriguez@gmail.com',
    specialty: 'Paciente',
    licensePrefix: 'PAC',
    isPatientOnly: true,
  },
  {
    role: 'ACUDIENTE',
    firstName: 'Elena',
    lastName: 'Sánchez Muñoz',
    docNumber: '1010700002',
    email: 'elena.sanchez@gmail.com',
    specialty: 'Acudiente',
    licensePrefix: 'ACU',
    isPatientOnly: true,
  },
  {
    role: 'CUIDADOR',
    firstName: 'Tomás',
    lastName: 'Gutiérrez Arias',
    docNumber: '1010700003',
    email: 'tomas.gutierrez@gmail.com',
    specialty: 'Cuidador',
    licensePrefix: 'CUI',
    isPatientOnly: true,
  },
];

async function main() {
  console.log('🚀 Creando usuarios de prueba para todos los roles...\n');

  // ====== PASO 1: Actualizar Juan Sebastian como SUPER_ADMIN ======
  console.log('👑 Configurando SUPER_ADMIN: Juan Sebastian Garzon Martinez...');
  
  const juanSebastian = await prisma.practitioner.findFirst({
    where: { firstName: { contains: 'Juan Sebastian' } },
    include: { user: true },
  });

  if (juanSebastian) {
    // Si tiene User, actualizar rol
    if (juanSebastian.user) {
      await prisma.user.update({
        where: { id: juanSebastian.user.id },
        data: { role: 'SUPER_ADMIN' },
      });
      console.log(`   ✅ User ${juanSebastian.user.email} → SUPER_ADMIN`);
    } else {
      // Crear User vinculado
      await prisma.user.create({
        data: {
          email: 'juan.garzon@medicare.ai',
          password: '$2a$10$SuperAdminHash',
          role: 'SUPER_ADMIN',
          firstName: 'Juan Sebastian',
          lastName: 'Garzon Martinez',
          practitionerId: juanSebastian.id,
        },
      });
      console.log(`   ✅ User creado: juan.garzon@medicare.ai → SUPER_ADMIN`);
    }
    console.log(`   📋 License: ${juanSebastian.license} | CC: ${juanSebastian.docNumber}\n`);
  } else {
    console.log('   ⚠️  Juan Sebastian no encontrado, creando...');
    const p = await prisma.practitioner.create({
      data: {
        license: 'ADM-000000001',
        firstName: 'Juan Sebastian',
        lastName: 'Garzon Martinez',
        specialty: 'Super Administrador',
        docType: 'CC',
        docNumber: '1009999999',
      },
    });
    const patient = await prisma.patient.create({
      data: {
        docType: 'CC',
        docNumber: '1009999999',
        firstName: 'Juan Sebastian',
        lastName: 'Garzon Martinez',
        birthDate: new Date('1995-01-01'),
        email: 'juan.garzon@medicare.ai',
      },
    });
    await prisma.user.create({
      data: {
        email: 'juan.garzon@medicare.ai',
        password: '$2a$10$SuperAdminHash',
        role: 'SUPER_ADMIN',
        firstName: 'Juan Sebastian',
        lastName: 'Garzon Martinez',
        practitionerId: p.id,
        patientId: patient.id,
      },
    });
    console.log(`   ✅ SUPER_ADMIN creado desde cero\n`);
  }

  // ====== PASO 2: Crear usuarios de prueba ======
  let created = 0;
  let skipped = 0;

  for (const u of testUsers) {
    // Verificar si ya existe por email
    const existingUser = await prisma.user.findUnique({ where: { email: u.email } });
    if (existingUser) {
      console.log(`   ⏭️  ${u.firstName} ${u.lastName} (${u.role}) ya existe`);
      skipped++;
      continue;
    }

    // Verificar si ya existe Patient con ese docNumber
    const existingPatient = await prisma.patient.findUnique({ where: { docNumber: u.docNumber } });

    const license = `${u.licensePrefix}-${u.docNumber.slice(-6)}`;

    let practitioner = null;
    // Solo crear Practitioner si NO es paciente/acudiente/cuidador
    if (!(u as any).isPatientOnly) {
      // Verificar si practitioner ya existe
      const existingPrac = await prisma.practitioner.findUnique({ where: { license } });
      if (existingPrac) {
        practitioner = existingPrac;
      } else {
        practitioner = await prisma.practitioner.create({
          data: {
            license,
            firstName: u.firstName,
            lastName: u.lastName,
            specialty: u.specialty,
            docType: 'CC',
            docNumber: u.docNumber,
          },
        });
      }
    }

    // Crear Patient (todos tienen perfil paciente)
    let patient = existingPatient;
    if (!patient) {
      patient = await prisma.patient.create({
        data: {
          docType: DocumentType.CC,
          docNumber: u.docNumber,
          firstName: u.firstName,
          lastName: u.lastName,
          birthDate: new Date('1985-06-15'),
          email: u.email,
        },
      });
    }

    // Crear User
    await prisma.user.create({
      data: {
        email: u.email,
        password: 'Test123!',
        role: u.role as any,
        firstName: u.firstName,
        lastName: u.lastName,
        practitionerId: practitioner?.id || null,
        patientId: patient.id,
      },
    });

    const loginInfo = practitioner 
      ? `License: ${license} | CC: ${u.docNumber}`
      : `CC: ${u.docNumber} (solo paciente)`;
    
    console.log(`   ✅ ${u.role.padEnd(28)} → ${u.firstName} ${u.lastName} | ${loginInfo}`);
    created++;
  }

  console.log(`\n📊 Resumen:`);
  console.log(`   - Usuarios creados: ${created}`);
  console.log(`   - Ya existentes: ${skipped}`);
  console.log(`   - Total roles cubiertos: ${created + skipped + 1} (incluye SUPER_ADMIN)`);
  console.log(`\n✅ Todos los roles tienen usuario de prueba.`);
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
