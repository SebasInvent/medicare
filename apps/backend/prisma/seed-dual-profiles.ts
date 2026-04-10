/**
 * seed-dual-profiles.ts
 * 
 * Crea Patient records para practitioners existentes que aún no tienen uno.
 * Implementa el patrón de "perfil dual": todo profesional es potencial paciente.
 * 
 * Ejecutar: npx ts-node prisma/seed-dual-profiles.ts
 */
import { PrismaClient, DocumentType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔄 Creando perfiles duales (Practitioner → Patient)...\n');

  // Obtener todos los practitioners
  const practitioners = await prisma.practitioner.findMany({
    include: { user: true },
  });

  let created = 0;
  let skipped = 0;
  let updated = 0;

  for (const p of practitioners) {
    // Generar una cédula si no tiene
    let docNumber = p.docNumber;
    if (!docNumber) {
      // Generar cédula basada en el ID para consistencia
      docNumber = `10${Date.now().toString().slice(-8)}${Math.floor(Math.random() * 10)}`;
      
      // Actualizar practitioner con la cédula
      await prisma.practitioner.update({
        where: { id: p.id },
        data: { 
          docNumber,
          docType: 'CC' as any,
        },
      });
      updated++;
      console.log(`  📝 Practitioner ${p.firstName} ${p.lastName} → asignada cédula ${docNumber}`);
    }

    // Verificar si ya existe un Patient con esa cédula
    const existingPatient = await prisma.patient.findUnique({
      where: { docNumber },
    });

    if (existingPatient) {
      console.log(`  ⏭️  ${p.firstName} ${p.lastName} ya tiene Patient record (CC: ${docNumber})`);
      skipped++;
      continue;
    }

    // Crear Patient record
    const patient = await prisma.patient.create({
      data: {
        docType: DocumentType.CC,
        docNumber,
        firstName: p.firstName,
        lastName: p.lastName,
        birthDate: new Date('1985-01-15'), // Placeholder
        email: p.user?.email || null,
      },
    });

    // Si hay User asociado, vincular también el Patient
    if (p.user) {
      await prisma.user.update({
        where: { id: p.user.id },
        data: { patientId: patient.id },
      });
      console.log(`  ✅ ${p.firstName} ${p.lastName} → Patient creado y vinculado a User (CC: ${docNumber})`);
    } else {
      console.log(`  ✅ ${p.firstName} ${p.lastName} → Patient creado (CC: ${docNumber})`);
    }
    
    created++;
  }

  console.log(`\n📊 Resumen:`);
  console.log(`   - Practitioners procesados: ${practitioners.length}`);
  console.log(`   - Patient records creados: ${created}`);
  console.log(`   - Cédulas asignadas: ${updated}`);
  console.log(`   - Ya existentes (skip): ${skipped}`);
  console.log(`\n✅ Perfiles duales listos. Los practitioners ahora pueden acceder como pacientes.`);
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
