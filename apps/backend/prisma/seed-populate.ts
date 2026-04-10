/**
 * seed-populate.ts — Poblamiento completo de la BD Medicare
 * 
 * Ejecutar: npx tsx prisma/seed-populate.ts
 */
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

// Helpers
const rnd = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const pastDate = (daysAgo: number) => new Date(Date.now() - daysAgo * 86400000);
const futureDate = (daysAhead: number) => new Date(Date.now() + daysAhead * 86400000);
const today = () => { const d = new Date(); d.setHours(rnd(7, 17), rnd(0, 59), 0, 0); return d; };

async function main() {
  console.log('🏗️  Poblando base de datos Medicare...\n');

  // ═══════════ ORGANIZACIONES ═══════════
  console.log('🏢 Creando organizaciones...');
  const orgs = [];
  const orgData = [
    { name: 'Hospital San José', type: 'hospital', city: 'Bogotá', state: 'Cundinamarca' },
    { name: 'Clínica del Norte', type: 'clinica', city: 'Medellín', state: 'Antioquia' },
    { name: 'Hospital Universitario', type: 'hospital', city: 'Cali', state: 'Valle del Cauca' },
    { name: 'Centro Médico Santa Fe', type: 'clinica', city: 'Bogotá', state: 'Cundinamarca' },
    { name: 'Hospital Regional del Sur', type: 'hospital', city: 'Barranquilla', state: 'Atlántico' },
  ];
  for (const o of orgData) {
    const org = await prisma.organization.create({ data: o });
    orgs.push(org);
  }

  // ═══════════ CAPs ═══════════
  console.log('🏥 Creando CAPs...');
  const caps = [];
  const capData = [
    { codigo: 'CAP-BOG-001', nombre: 'CAP Suba Norte', direccion: 'Cra 104 #152-20', ciudad: 'Bogotá', departamento: 'Cundinamarca', telefono: '601-555-0001', email: 'cap.suba@medicare.gov.co', poblacionAsignada: 28000, poblacionActual: 22400, horarioApertura: '06:00', horarioCierre: '20:00', diasOperacion: 'Lunes a Sábado' },
    { codigo: 'CAP-BOG-002', nombre: 'CAP Kennedy Sur', direccion: 'Cll 38 Sur #72-50', ciudad: 'Bogotá', departamento: 'Cundinamarca', telefono: '601-555-0002', email: 'cap.kennedy@medicare.gov.co', poblacionAsignada: 30000, poblacionActual: 26500, horarioApertura: '06:00', horarioCierre: '18:00', diasOperacion: 'Lunes a Viernes' },
    { codigo: 'CAP-MED-001', nombre: 'CAP Robledo', direccion: 'Cra 80 #65-100', ciudad: 'Medellín', departamento: 'Antioquia', telefono: '604-555-0003', email: 'cap.robledo@medicare.gov.co', poblacionAsignada: 25000, poblacionActual: 19800, horarioApertura: '07:00', horarioCierre: '19:00', diasOperacion: 'Lunes a Viernes' },
    { codigo: 'CAP-CAL-001', nombre: 'CAP Aguablanca', direccion: 'Cll 73 #28-40', ciudad: 'Cali', departamento: 'Valle del Cauca', telefono: '602-555-0004', email: 'cap.aguablanca@medicare.gov.co', poblacionAsignada: 32000, poblacionActual: 29000, horarioApertura: '06:00', horarioCierre: '20:00', diasOperacion: 'Lunes a Sábado', tieneUrgencias: true },
    { codigo: 'CAP-BAR-001', nombre: 'CAP Soledad', direccion: 'Cra 20 #15-45', ciudad: 'Barranquilla', departamento: 'Atlántico', telefono: '605-555-0005', email: 'cap.soledad@medicare.gov.co', poblacionAsignada: 27000, poblacionActual: 21000, horarioApertura: '07:00', horarioCierre: '17:00', diasOperacion: 'Lunes a Viernes' },
  ];
  for (const c of capData) {
    const cap = await prisma.cAP.create({ data: c });
    caps.push(cap);
  }

  // ═══════════ IPS ═══════════
  console.log('🏨 Creando IPS...');
  const ipsList = [];
  const ipsData = [
    { codigo: 'IPS-BOG-001', nombre: 'Hospital San José - IPS', tipo: 'hospital', nivelComplejidad: 'NIVEL_3' as any, direccion: 'Cll 10 #18-75', ciudad: 'Bogotá', departamento: 'Cundinamarca', telefono: '601-555-1001', numeroCamas: 250, numeroQuirofanos: 8, numeroUCI: 30, servicios: JSON.stringify(['cardiologia', 'neurologia', 'cirugia_general', 'urgencias', 'pediatria', 'ginecologia']) },
    { codigo: 'IPS-MED-001', nombre: 'Clínica del Norte - IPS', tipo: 'clinica', nivelComplejidad: 'NIVEL_2' as any, direccion: 'Cra 65 #48-32', ciudad: 'Medellín', departamento: 'Antioquia', telefono: '604-555-1002', numeroCamas: 120, numeroQuirofanos: 4, numeroUCI: 12, servicios: JSON.stringify(['medicina_interna', 'ortopedia', 'dermatologia', 'laboratorio']) },
    { codigo: 'IPS-CAL-001', nombre: 'Hospital Universitario Cali', tipo: 'hospital', nivelComplejidad: 'NIVEL_4' as any, direccion: 'Cll 5 #36-08', ciudad: 'Cali', departamento: 'Valle del Cauca', telefono: '602-555-1003', numeroCamas: 400, numeroQuirofanos: 15, numeroUCI: 50, servicios: JSON.stringify(['oncologia', 'trasplantes', 'neurocirugia', 'cardiocirugia', 'neonatologia']) },
    { codigo: 'IPS-BOG-002', nombre: 'Centro Médico Santa Fe - IPS', tipo: 'clinica', nivelComplejidad: 'NIVEL_2' as any, direccion: 'Cra 7 #117-15', ciudad: 'Bogotá', departamento: 'Cundinamarca', telefono: '601-555-1004', numeroCamas: 80, numeroQuirofanos: 3, servicios: JSON.stringify(['odontologia_especializada', 'oftalmologia', 'otorrinolaringologia']) },
    { codigo: 'IPS-BAR-001', nombre: 'Hospital Regional del Atlántico', tipo: 'hospital', nivelComplejidad: 'NIVEL_3' as any, direccion: 'Cll 30 #25-60', ciudad: 'Barranquilla', departamento: 'Atlántico', telefono: '605-555-1005', numeroCamas: 180, numeroQuirofanos: 6, numeroUCI: 20, servicios: JSON.stringify(['urgencias', 'cirugia_general', 'traumatologia', 'medicina_interna']) },
  ];
  for (const i of ipsData) {
    const ips = await prisma.iPS.create({ data: i });
    ipsList.push(ips);
  }

  // ═══════════ ADRES REGIONALES ═══════════
  console.log('💰 Creando ADRES Regionales...');
  const adresList = [];
  const adresData = [
    { codigo: 'ADRES-CUN', nombre: 'ADRES Regional Cundinamarca', departamento: 'Cundinamarca', presupuestoAnual: 850000000000, presupuestoEjecutado: 620000000000, director: 'Gloria Ramírez Soto', email: 'cundinamarca@adres.gov.co' },
    { codigo: 'ADRES-ANT', nombre: 'ADRES Regional Antioquia', departamento: 'Antioquia', presupuestoAnual: 720000000000, presupuestoEjecutado: 510000000000, director: 'Hernando Ospina Mejía', email: 'antioquia@adres.gov.co' },
    { codigo: 'ADRES-VAC', nombre: 'ADRES Regional Valle del Cauca', departamento: 'Valle del Cauca', presupuestoAnual: 630000000000, presupuestoEjecutado: 445000000000, director: 'Miguel Fernández', email: 'valle@adres.gov.co' },
    { codigo: 'ADRES-ATL', nombre: 'ADRES Regional Atlántico', departamento: 'Atlántico', presupuestoAnual: 480000000000, presupuestoEjecutado: 320000000000, director: 'Lucia Barrera', email: 'atlantico@adres.gov.co' },
  ];
  for (const a of adresData) {
    const adres = await prisma.aDRESRegional.create({ data: a });
    adresList.push(adres);
  }

  // Link CAPs & IPS to ADRES
  await prisma.cAP.update({ where: { id: caps[0].id }, data: { adresRegionalId: adresList[0].id } });
  await prisma.cAP.update({ where: { id: caps[1].id }, data: { adresRegionalId: adresList[0].id } });
  await prisma.cAP.update({ where: { id: caps[2].id }, data: { adresRegionalId: adresList[1].id } });
  await prisma.cAP.update({ where: { id: caps[3].id }, data: { adresRegionalId: adresList[2].id } });
  await prisma.cAP.update({ where: { id: caps[4].id }, data: { adresRegionalId: adresList[3].id } });
  await prisma.iPS.update({ where: { id: ipsList[0].id }, data: { adresRegionalId: adresList[0].id } });
  await prisma.iPS.update({ where: { id: ipsList[1].id }, data: { adresRegionalId: adresList[1].id } });
  await prisma.iPS.update({ where: { id: ipsList[2].id }, data: { adresRegionalId: adresList[2].id } });
  await prisma.iPS.update({ where: { id: ipsList[3].id }, data: { adresRegionalId: adresList[0].id } });
  await prisma.iPS.update({ where: { id: ipsList[4].id }, data: { adresRegionalId: adresList[3].id } });

  // ═══════════ OBTENER PRACTITIONER + PATIENT IDS ═══════════
  const practitioners = await prisma.practitioner.findMany({ take: 35 });
  const patients = await prisma.patient.findMany({ take: 50 });
  if (practitioners.length < 5 || patients.length < 10) {
    console.error('❌ No hay suficientes practitioners/patients. Ejecuta seed-roles.ts primero.');
    return;
  }

  // ═══════════ PERSONAL CAP ═══════════
  console.log('👨‍⚕️ Asignando personal a CAPs...');
  const capPersonal = [
    { capIdx: 0, pracIdx: 0, cargo: 'DIRECTOR_CAP', esDirector: true },
    { capIdx: 0, pracIdx: 1, cargo: 'MEDICO_CAP', esDirector: false },
    { capIdx: 0, pracIdx: 2, cargo: 'ENFERMERO_CAP', esDirector: false },
    { capIdx: 1, pracIdx: 3, cargo: 'DIRECTOR_CAP', esDirector: true },
    { capIdx: 1, pracIdx: 4, cargo: 'MEDICO_CAP', esDirector: false },
    { capIdx: 2, pracIdx: 5, cargo: 'DIRECTOR_CAP', esDirector: true },
    { capIdx: 2, pracIdx: 6, cargo: 'ODONTOLOGO_CAP', esDirector: false },
    { capIdx: 3, pracIdx: 7, cargo: 'MEDICO_CAP', esDirector: false },
    { capIdx: 4, pracIdx: 8, cargo: 'MEDICO_CAP', esDirector: false },
  ];
  for (const cp of capPersonal) {
    if (practitioners[cp.pracIdx]) {
      await prisma.personalCAP.create({
        data: { capId: caps[cp.capIdx].id, practitionerId: practitioners[cp.pracIdx].id, cargo: cp.cargo, esDirector: cp.esDirector },
      }).catch(() => {});
    }
  }

  // ═══════════ PERSONAL IPS ═══════════
  console.log('🏨 Asignando personal a IPS...');
  const ipsPersonal = [
    { ipsIdx: 0, pracIdx: 9, cargo: 'DIRECTOR_IPS', esDirector: true, especialidad: 'Dirección' },
    { ipsIdx: 0, pracIdx: 10, cargo: 'ESPECIALISTA_IPS', esDirector: false, especialidad: 'Cardiología' },
    { ipsIdx: 0, pracIdx: 11, cargo: 'URGENCIAS_IPS', esDirector: false, especialidad: 'Urgencias' },
    { ipsIdx: 1, pracIdx: 12, cargo: 'ESPECIALISTA_IPS', esDirector: false, especialidad: 'Ortopedia' },
    { ipsIdx: 2, pracIdx: 13, cargo: 'CIRUJANO_IPS', esDirector: false, especialidad: 'Cirugía General' },
    { ipsIdx: 3, pracIdx: 14, cargo: 'ESPECIALISTA_IPS', esDirector: false, especialidad: 'Oftalmología' },
    { ipsIdx: 4, pracIdx: 15, cargo: 'URGENCIAS_IPS', esDirector: false, especialidad: 'Urgencias' },
  ];
  for (const ip of ipsPersonal) {
    if (practitioners[ip.pracIdx]) {
      await prisma.personalIPS.create({
        data: { ipsId: ipsList[ip.ipsIdx].id, practitionerId: practitioners[ip.pracIdx].id, cargo: ip.cargo, esDirector: ip.esDirector, especialidad: ip.especialidad },
      }).catch(() => {});
    }
  }

  // ═══════════ INVENTORY (MEDICAMENTOS) ═══════════
  console.log('💊 Creando inventario de medicamentos...');
  const meds = [
    { medicationCode: 'ATC-N02BE01', medicationName: 'Acetaminofén 500mg', quantity: 5000, minQuantity: 500, batchNumber: 'LOT-2025-001', unitPrice: 180, status: 'available' },
    { medicationCode: 'ATC-C09AA02', medicationName: 'Enalapril 20mg', quantity: 2000, minQuantity: 300, batchNumber: 'LOT-2025-002', unitPrice: 350, status: 'available' },
    { medicationCode: 'ATC-A10BA02', medicationName: 'Metformina 850mg', quantity: 3500, minQuantity: 400, batchNumber: 'LOT-2025-003', unitPrice: 280, status: 'available' },
    { medicationCode: 'ATC-N02BA01', medicationName: 'Ácido Acetilsalicílico 100mg', quantity: 4000, minQuantity: 600, batchNumber: 'LOT-2025-004', unitPrice: 120, status: 'available' },
    { medicationCode: 'ATC-J01CA04', medicationName: 'Amoxicilina 500mg', quantity: 1800, minQuantity: 200, batchNumber: 'LOT-2025-005', unitPrice: 420, status: 'available' },
    { medicationCode: 'ATC-R06AX13', medicationName: 'Loratadina 10mg', quantity: 2500, minQuantity: 300, batchNumber: 'LOT-2025-006', unitPrice: 150, status: 'available' },
    { medicationCode: 'ATC-A02BC01', medicationName: 'Omeprazol 20mg', quantity: 3000, minQuantity: 350, batchNumber: 'LOT-2025-007', unitPrice: 280, status: 'available' },
    { medicationCode: 'ATC-M01AE01', medicationName: 'Ibuprofeno 400mg', quantity: 4200, minQuantity: 500, batchNumber: 'LOT-2025-008', unitPrice: 200, status: 'available' },
    { medicationCode: 'ATC-C03CA01', medicationName: 'Furosemida 40mg', quantity: 800, minQuantity: 100, batchNumber: 'LOT-2025-009', unitPrice: 290, status: 'low_stock' },
    { medicationCode: 'ATC-B01AC06', medicationName: 'Clopidogrel 75mg', quantity: 1200, minQuantity: 150, batchNumber: 'LOT-2025-010', unitPrice: 890, status: 'available' },
    { medicationCode: 'ATC-C10AA05', medicationName: 'Atorvastatina 40mg', quantity: 2800, minQuantity: 300, batchNumber: 'LOT-2025-011', unitPrice: 520, status: 'available' },
    { medicationCode: 'ATC-H02AB06', medicationName: 'Prednisolona 5mg', quantity: 150, minQuantity: 200, batchNumber: 'LOT-2024-012', unitPrice: 380, status: 'low_stock' },
    { medicationCode: 'ATC-R03AC02', medicationName: 'Salbutamol Inhalador', quantity: 600, minQuantity: 100, batchNumber: 'LOT-2025-013', unitPrice: 12500, status: 'available' },
    { medicationCode: 'ATC-N05BA01', medicationName: 'Diazepam 5mg', quantity: 400, minQuantity: 50, batchNumber: 'LOT-2025-014', unitPrice: 450, status: 'available' },
    { medicationCode: 'ATC-A12AA04', medicationName: 'Carbonato de Calcio 600mg', quantity: 3200, minQuantity: 400, batchNumber: 'LOT-2025-015', unitPrice: 160, status: 'available' },
  ];
  for (const m of meds) {
    await prisma.inventory.create({
      data: {
        ...m,
        presentation: pick(['Tabletas', 'Cápsulas', 'Jarabe 120ml', 'Inhalador', 'Comprimidos']),
        quantityUnit: pick(['tabletas', 'cápsulas', 'frascos', 'unidades']),
        expiryDate: futureDate(rnd(180, 730)),
        supplier: pick(['Tecnoquímicas', 'Genfar', 'La Santé', 'Procaps', 'Bayer Colombia']),
        totalValue: m.quantity * m.unitPrice,
        lastRestockDate: pastDate(rnd(5, 60)),
        location: `Estante ${pick(['A', 'B', 'C', 'D'])}-${rnd(1, 8)}`,
        organizationId: pick(orgs).id,
      },
    });
  }

  // ═══════════ APPOINTMENTS + ENCOUNTERS + CLINICAL DATA ═══════════
  console.log('📅 Creando citas, encuentros y datos clínicos...');
  const diagCodes = [
    { code: 'J06.9', desc: 'Infección aguda de las vías respiratorias superiores' },
    { code: 'I10', desc: 'Hipertensión esencial (primaria)' },
    { code: 'E11.9', desc: 'Diabetes mellitus tipo 2 sin complicaciones' },
    { code: 'M54.5', desc: 'Dolor lumbar' },
    { code: 'K21.0', desc: 'Enfermedad por reflujo gastroesofágico' },
    { code: 'J45.9', desc: 'Asma no especificada' },
    { code: 'N39.0', desc: 'Infección de vías urinarias' },
    { code: 'F32.9', desc: 'Episodio depresivo no especificado' },
    { code: 'L30.9', desc: 'Dermatitis no especificada' },
    { code: 'R51', desc: 'Cefalea' },
  ];

  const medNames = ['Acetaminofén 500mg', 'Ibuprofeno 400mg', 'Amoxicilina 500mg', 'Omeprazol 20mg', 'Loratadina 10mg', 'Metformina 850mg', 'Enalapril 20mg'];
  const modalities = ['consulta externa', 'control', 'urgencias', 'especialista', 'telemedicina'];

  // 60 appointments spread over last 90 days and next 30 days
  for (let i = 0; i < 60; i++) {
    const pat = pick(patients);
    const prac = pick(practitioners.slice(0, 20)); // only clinical practitioners
    const org = pick(orgs);
    const daysOffset = rnd(-90, 30);
    const start = new Date(Date.now() + daysOffset * 86400000);
    start.setHours(rnd(7, 16), pick([0, 15, 30, 45]), 0, 0);
    const end = new Date(start.getTime() + rnd(20, 60) * 60000);
    const isPast = daysOffset < 0;
    const status = isPast ? pick(['fulfilled', 'fulfilled', 'fulfilled', 'cancelled', 'noshow'] as any[]) : pick(['booked', 'booked', 'pending'] as any[]);

    const appt = await prisma.appointment.create({
      data: {
        status,
        modality: pick(modalities),
        start,
        end,
        patientId: pat.id,
        practitionerId: prac.id,
        organizationId: org.id,
        cancellationReason: status === 'cancelled' ? pick(['Paciente canceló', 'Médico no disponible', 'Reagendamiento']) : null,
      },
    });

    // Create encounter + clinical data for fulfilled appointments
    if (status === 'fulfilled') {
      const diag = pick(diagCodes);
      const enc = await prisma.encounter.create({
        data: {
          status: 'finished',
          reason: diag.desc,
          start,
          end,
          patientId: pat.id,
          practitionerId: prac.id,
          appointmentId: appt.id,
        },
      });

      // Observations (vitals)
      const vitals = [
        { category: 'vital-signs', code: '8480-6', valueQuantity: rnd(100, 160), valueUnit: 'mmHg', valueString: null, status: 'final' },
        { category: 'vital-signs', code: '8462-4', valueQuantity: rnd(60, 100), valueUnit: 'mmHg', valueString: null, status: 'final' },
        { category: 'vital-signs', code: '8867-4', valueQuantity: rnd(55, 110), valueUnit: 'bpm', valueString: null, status: 'final' },
        { category: 'vital-signs', code: '8310-5', valueQuantity: +(35.5 + Math.random() * 2.5).toFixed(1), valueUnit: '°C', valueString: null, status: 'final' },
        { category: 'vital-signs', code: '2708-6', valueQuantity: rnd(93, 100), valueUnit: '%', valueString: null, status: 'final' },
      ];
      for (const v of vitals) {
        await prisma.observation.create({
          data: { ...v, encounterId: enc.id, patientId: pat.id, performerId: prac.id, effectiveDateTime: start },
        });
      }

      // Condition (diagnosis)
      await prisma.condition.create({
        data: {
          clinicalStatus: 'active',
          verificationStatus: pick(['confirmed', 'confirmed', 'differential']),
          category: 'encounter-diagnosis',
          code: diag.code,
          onsetDateTime: start,
          encounterId: enc.id,
          patientId: pat.id,
          asserterId: prac.id,
        },
      });

      // Prescription (for ~70% of encounters)
      if (Math.random() < 0.7) {
        const med = pick(medNames);
        const rx = await prisma.prescription.create({
          data: {
            medicationCode: `ATC-${rnd(10000, 99999)}`,
            medicationName: med,
            dosage: pick(['500mg', '400mg', '850mg', '20mg', '10mg']),
            frequency: pick(['cada 8 horas', 'cada 12 horas', 'cada 24 horas', 'cada 6 horas']),
            duration: rnd(3, 30),
            instructions: pick(['Tomar con alimentos', 'En ayunas', 'Antes de dormir', 'Con abundante agua', null]),
            status: 'active',
            patientId: pat.id,
            encounterId: enc.id,
            practitionerId: prac.id,
          },
        });

        // Dispensation (for ~50% of prescriptions)
        if (Math.random() < 0.5) {
          await prisma.dispensation.create({
            data: {
              quantity: rnd(10, 60),
              quantityUnit: pick(['tabletas', 'cápsulas', 'ml']),
              status: 'completed',
              prescriptionId: rx.id,
              patientId: pat.id,
              dispenserId: pick(practitioners).id,
            },
          });
        }
      }

      // Lab order (for ~40% of encounters)
      if (Math.random() < 0.4) {
        const labOrder = await prisma.laboratoryOrder.create({
          data: {
            testCodes: JSON.stringify(pick([['CBC', 'GLU'], ['HbA1c', 'LIPIDS'], ['TSH', 'T4'], ['BUN', 'CREAT', 'UA'], ['PCR', 'VSG']])),
            priority: pick(['routine', 'routine', 'urgent']),
            status: pick(['completed', 'completed', 'pending', 'in_progress']),
            patientId: pat.id,
            encounterId: enc.id,
            practitionerId: prac.id,
          },
        });

        // Lab results if completed
        if (labOrder.status === 'completed') {
          const tests = [
            { testCode: 'GLU', testName: 'Glucosa en ayunas', result: `${rnd(70, 180)}`, unit: 'mg/dL', referenceRange: '70-100', interpretation: rnd(70, 100) <= 100 ? 'normal' : 'abnormal' },
            { testCode: 'HGB', testName: 'Hemoglobina', result: `${(10 + Math.random() * 8).toFixed(1)}`, unit: 'g/dL', referenceRange: '12.0-17.5', interpretation: 'normal' },
            { testCode: 'WBC', testName: 'Leucocitos', result: `${(4 + Math.random() * 8).toFixed(1)}`, unit: 'x10³/µL', referenceRange: '4.5-11.0', interpretation: 'normal' },
          ];
          for (const t of tests) {
            await prisma.laboratoryResult.create({
              data: { ...t, status: 'final', resultDate: new Date(start.getTime() + 86400000), orderId: labOrder.id },
            });
          }
        }
      }

      // Imaging order (for ~20% of encounters)
      if (Math.random() < 0.2) {
        const imgOrder = await prisma.imagingOrder.create({
          data: {
            studyType: pick(['x-ray', 'ultrasound', 'ct', 'mri']),
            bodyRegion: pick(['chest', 'abdomen', 'spine', 'head', 'knee']),
            clinicalInfo: diag.desc,
            status: pick(['completed', 'pending', 'scheduled']),
            patientId: pat.id,
            encounterId: enc.id,
            practitionerId: prac.id,
          },
        });

        if (imgOrder.status === 'completed') {
          await prisma.imagingResult.create({
            data: {
              studyDate: new Date(start.getTime() + 2 * 86400000),
              findings: pick(['Sin hallazgos patológicos significativos', 'Leve cardiomegalia', 'Consolidación basal derecha', 'Escoliosis leve', 'Quiste renal simple']),
              impression: pick(['Estudio dentro de límites normales', 'Hallazgos compatibles con diagnóstico clínico', 'Se sugiere control en 6 meses']),
              recommendation: pick(['Control de seguimiento', 'No requiere estudios adicionales', 'Correlacionar clínicamente', null]),
              status: 'final',
              orderId: imgOrder.id,
            },
          });
        }
      }
    }
  }

  // ═══════════ CITAS CAP ═══════════
  console.log('📋 Creando citas en CAPs...');
  const tiposConsulta = ['medicina_general', 'odontologia', 'enfermeria', 'vacunacion', 'control_prenatal', 'control_cronico'];
  for (let i = 0; i < 40; i++) {
    const cap = pick(caps);
    const pat = pick(patients);
    const daysOffset = rnd(-30, 15);
    const fecha = new Date(Date.now() + daysOffset * 86400000);
    fecha.setHours(rnd(7, 16), pick([0, 15, 30, 45]), 0, 0);
    const isPast = daysOffset < 0;

    await prisma.citaCAP.create({
      data: {
        capId: cap.id,
        patientId: pat.id,
        practitionerId: pick(practitioners).id,
        fechaHora: fecha,
        duracionMinutos: pick([15, 20, 30]),
        tipoConsulta: pick(tiposConsulta),
        motivo: pick(['Control de rutina', 'Dolor abdominal', 'Vacunación', 'Control prenatal', 'Revisión de exámenes', 'Dolor de cabeza persistente', 'Control de presión', null]),
        estado: isPast ? pick(['completada', 'completada', 'no_asistio', 'cancelada']) : pick(['programada', 'confirmada']),
      },
    });
  }

  // ═══════════ REMISIONES ═══════════
  console.log('🔄 Creando remisiones CAP→IPS...');
  const especialidades = ['Cardiología', 'Neurología', 'Ortopedia', 'Dermatología', 'Oftalmología', 'Ginecología', 'Urología', 'Gastroenterología'];
  for (let i = 0; i < 20; i++) {
    const diag = pick(diagCodes);
    await prisma.remision.create({
      data: {
        codigo: `REM-2025-${String(i + 1).padStart(4, '0')}`,
        patientId: pick(patients).id,
        capOrigenId: pick(caps).id,
        ipsDestinoId: pick(ipsList).id,
        diagnostico: diag.code,
        motivoRemision: `Requiere valoración especializada por ${diag.desc}`,
        especialidadRequerida: pick(especialidades),
        prioridad: pick(['normal', 'normal', 'prioritario', 'urgente']),
        estado: pick(['SOLICITADA', 'APROBADA', 'APROBADA', 'EN_PROCESO', 'COMPLETADA', 'COMPLETADA']),
        fechaSolicitud: pastDate(rnd(1, 60)),
        medicoRemitenteId: pick(practitioners).id,
        notas: pick(['Paciente con antecedentes familiares', 'Evolución tórpida', 'No responde a tratamiento ambulatorio', null]),
      },
    });
  }

  // ═══════════ PAGOS ADRES ═══════════
  console.log('💵 Creando pagos ADRES...');
  for (let i = 0; i < 15; i++) {
    const adres = pick(adresList);
    await prisma.pagoADRES.create({
      data: {
        adresRegionalId: adres.id,
        ipsDestinoId: pick(ipsList).id,
        concepto: pick(['Pago UPC mensual', 'Reembolso servicios NO PBS', 'Pago alto costo', 'Giro directo prestaciones', 'Liquidación trimestral']),
        monto: rnd(50000000, 800000000),
        fechaPago: pastDate(rnd(1, 90)),
        numeroFactura: `FAC-${rnd(10000, 99999)}`,
        periodo: pick(['2025-01', '2025-02', '2025-03', '2025-04', '2025-05', '2025-06']),
        estado: pick(['procesado', 'procesado', 'pendiente']),
      },
    });
  }

  // ═══════════ TRIAGE SESSIONS ═══════════
  console.log('🤖 Creando sesiones de triage IA...');
  const symptoms = ['dolor de cabeza', 'fiebre', 'tos persistente', 'dolor abdominal', 'fatiga', 'mareo', 'dolor de pecho', 'dificultad para respirar', 'dolor articular', 'náuseas'];
  for (let i = 0; i < 25; i++) {
    const pat = pick(patients);
    const numSymptoms = rnd(1, 4);
    const selectedSymptoms = Array.from({ length: numSymptoms }, () => pick(symptoms)).filter((v, j, a) => a.indexOf(v) === j);
    const risk = pick(['LOW', 'LOW', 'MEDIUM', 'MEDIUM', 'HIGH', 'CRITICAL']) as any;
    const urgency = risk === 'CRITICAL' ? rnd(80, 100) : risk === 'HIGH' ? rnd(50, 79) : risk === 'MEDIUM' ? rnd(25, 49) : rnd(0, 24);

    await prisma.triageSession.create({
      data: {
        patientId: pat.id,
        status: pick(['COMPLETED', 'COMPLETED', 'COMPLETED', 'IN_PROGRESS', 'STARTED']),
        symptoms: selectedSymptoms,
        riskLevel: risk,
        urgencyScore: urgency,
        recommendedSpecialty: pick(['Medicina General', 'Cardiología', 'Neumología', 'Gastroenterología', 'Neurología', null]),
        recommendedAction: pick(['Consulta médica en 24h', 'Monitoreo en casa', 'Acudir a urgencias', 'Agendar cita control', 'Teleconsulta recomendada']),
        aiModel: pick(['gpt-4', 'claude-3', 'ollama-medical']),
        startedAt: pastDate(rnd(1, 45)),
        completedAt: pastDate(rnd(0, 44)),
      },
    });
  }

  // ═══════════ VITAL SCANS ═══════════
  console.log('📱 Creando escaneos de vitales (Scanface)...');
  for (let i = 0; i < 30; i++) {
    const hr = rnd(55, 120);
    const sys = rnd(95, 170);
    const dia = rnd(55, 110);
    const spo2 = +(94 + Math.random() * 6).toFixed(1);
    const hasAlert = hr > 100 || sys > 140 || dia > 90 || spo2 < 95;
    await prisma.vitalScan.create({
      data: {
        patientId: pick(patients).id,
        heartRate: hr,
        heartRateVariability: +(20 + Math.random() * 80).toFixed(1),
        oxygenSaturation: spo2,
        bloodPressureSys: sys,
        bloodPressureDia: dia,
        stressLevel: +(Math.random() * 100).toFixed(1),
        respiratoryRate: rnd(12, 25),
        duration: pick([30, 45, 60]),
        quality: +(0.5 + Math.random() * 0.5).toFixed(2),
        method: pick(['rppg_local', 'rppg_local', 'binah_api']),
        hasAlerts: hasAlert,
        alerts: hasAlert ? [{ param: hr > 100 ? 'heartRate' : 'bloodPressure', level: 'high' }] : undefined,
        createdAt: pastDate(rnd(0, 60)),
      },
    });
  }

  // ═══════════ RECOMENDACIONES ═══════════
  console.log('💡 Creando recomendaciones personalizadas...');
  const recs = [
    { cat: 'NUTRITION', title: 'Reducir consumo de sodio', content: 'Se recomienda limitar la ingesta diaria de sal a menos de 5g. Evite alimentos procesados y embutidos. Prefiera condimentos naturales como hierbas y especias.' },
    { cat: 'EXERCISE', title: 'Caminata diaria de 30 minutos', content: 'Realice caminatas a paso moderado durante al menos 30 minutos, 5 días a la semana. Esto ayuda a controlar la presión arterial y mejora la salud cardiovascular.' },
    { cat: 'SLEEP', title: 'Mejorar higiene del sueño', content: 'Establezca un horario regular para dormir. Evite pantallas 1 hora antes de acostarse. Mantenga la habitación oscura y fresca.' },
    { cat: 'PREVENTION', title: 'Vacunación contra influenza', content: 'Se recomienda la vacuna anual contra la influenza, especialmente para personas mayores de 60 años o con condiciones crónicas.' },
    { cat: 'MEDICATION', title: 'No suspenda su medicamento', content: 'Continúe tomando su medicación según lo prescrito. No la suspenda sin consultar primero con su médico, incluso si se siente mejor.' },
    { cat: 'MENTAL_HEALTH', title: 'Técnicas de manejo del estrés', content: 'Practique respiración profunda durante 5 minutos al despertar y antes de dormir. Considere actividades como yoga o meditación guiada.' },
    { cat: 'LIFESTYLE', title: 'Hidratación adecuada', content: 'Consuma al menos 2 litros de agua al día. Aumente la ingesta en días calurosos o si realiza actividad física intensa.' },
    { cat: 'PREVENTION', title: 'Control de glucosa trimestral', content: 'Realice el examen de hemoglobina glicosilada (HbA1c) cada 3 meses para un adecuado seguimiento de su diabetes.' },
    { cat: 'URGENT', title: 'Consulte a urgencias si empeora', content: 'Si presenta dificultad para respirar, dolor de pecho intenso, o fiebre superior a 39°C por más de 48 horas, acuda inmediatamente a urgencias.' },
  ];
  for (let i = 0; i < 35; i++) {
    const rec = pick(recs);
    await prisma.recommendation.create({
      data: {
        patientId: pick(patients).id,
        category: rec.cat as any,
        title: rec.title,
        content: rec.content,
        sourceType: pick(['triage', 'scanface', 'ai', 'manual']),
        priority: rnd(1, 10),
        status: pick(['ACTIVE', 'ACTIVE', 'VIEWED', 'COMPLETED', 'DISMISSED']),
        validFrom: pastDate(rnd(0, 30)),
        validUntil: futureDate(rnd(30, 180)),
      },
    });
  }

  // ═══════════ HEALTH EVENTS ═══════════
  console.log('🩺 Creando eventos de salud facturables...');
  for (let i = 0; i < 15; i++) {
    await prisma.healthEvent.create({
      data: {
        patientId: pick(patients).id,
        eventType: pick(['BASIC', 'BASIC', 'COMPLETE', 'PREMIUM', 'PRESENCIAL']),
        basePrice: pick([15000, 35000, 75000, 120000]),
        finalPrice: pick([15000, 35000, 75000, 120000]),
        status: pick(['INITIATED', 'IN_PROGRESS', 'COMPLETED', 'COMPLETED', 'BILLED', 'PAID']),
        completedAt: Math.random() > 0.4 ? pastDate(rnd(0, 30)) : null,
        createdAt: pastDate(rnd(0, 60)),
      },
    });
  }

  // ═══════════ FINAL COUNT ═══════════
  console.log('\n📊 RESULTADO FINAL:');
  const finalCounts: Record<string, number> = {};
  finalCounts['Organization'] = await prisma.organization.count();
  finalCounts['CAP'] = await prisma.cAP.count();
  finalCounts['IPS'] = await prisma.iPS.count();
  finalCounts['ADRESRegional'] = await prisma.aDRESRegional.count();
  finalCounts['PersonalCAP'] = await prisma.personalCAP.count();
  finalCounts['PersonalIPS'] = await prisma.personalIPS.count();
  finalCounts['Inventory'] = await prisma.inventory.count();
  finalCounts['Appointment'] = await prisma.appointment.count();
  finalCounts['Encounter'] = await prisma.encounter.count();
  finalCounts['Observation'] = await prisma.observation.count();
  finalCounts['Condition'] = await prisma.condition.count();
  finalCounts['Prescription'] = await prisma.prescription.count();
  finalCounts['Dispensation'] = await prisma.dispensation.count();
  finalCounts['LaboratoryOrder'] = await prisma.laboratoryOrder.count();
  finalCounts['LaboratoryResult'] = await prisma.laboratoryResult.count();
  finalCounts['ImagingOrder'] = await prisma.imagingOrder.count();
  finalCounts['ImagingResult'] = await prisma.imagingResult.count();
  finalCounts['CitaCAP'] = await prisma.citaCAP.count();
  finalCounts['Remision'] = await prisma.remision.count();
  finalCounts['PagoADRES'] = await prisma.pagoADRES.count();
  finalCounts['TriageSession'] = await prisma.triageSession.count();
  finalCounts['VitalScan'] = await prisma.vitalScan.count();
  finalCounts['Recommendation'] = await prisma.recommendation.count();
  finalCounts['HealthEvent'] = await prisma.healthEvent.count();

  for (const [t, c] of Object.entries(finalCounts)) {
    console.log(`  ✅ ${t.padEnd(25)} ${c}`);
  }
  console.log('\n🎉 Base de datos poblada exitosamente.');
}

main()
  .catch((e) => { console.error('❌ Error:', e); process.exit(1); })
  .finally(() => prisma.$disconnect());
