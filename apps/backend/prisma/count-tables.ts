import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  const counts: Record<string, number> = {};
  counts['User'] = await prisma.user.count();
  counts['Patient'] = await prisma.patient.count();
  counts['Practitioner'] = await prisma.practitioner.count();
  counts['Organization'] = await prisma.organization.count();
  counts['Appointment'] = await prisma.appointment.count();
  counts['Encounter'] = await prisma.encounter.count();
  counts['Observation'] = await prisma.observation.count();
  counts['Condition'] = await prisma.condition.count();
  counts['Prescription'] = await prisma.prescription.count();
  counts['Dispensation'] = await prisma.dispensation.count();
  counts['Inventory'] = await prisma.inventory.count();
  counts['Authorization'] = await prisma.authorization.count();
  counts['LaboratoryOrder'] = await prisma.laboratoryOrder.count();
  counts['LaboratoryResult'] = await prisma.laboratoryResult.count();
  counts['ImagingOrder'] = await prisma.imagingOrder.count();
  counts['ImagingResult'] = await prisma.imagingResult.count();
  counts['CAP'] = await prisma.cAP.count();
  counts['IPS'] = await prisma.iPS.count();
  counts['PersonalCAP'] = await prisma.personalCAP.count();
  counts['PersonalIPS'] = await prisma.personalIPS.count();
  counts['CitaCAP'] = await prisma.citaCAP.count();
  counts['Remision'] = await prisma.remision.count();
  counts['ADRESRegional'] = await prisma.aDRESRegional.count();
  counts['PagoADRES'] = await prisma.pagoADRES.count();
  counts['TriageSession'] = await prisma.triageSession.count();
  counts['AuditEvent'] = await prisma.auditEvent.count();

  console.log('\n📊 ESTADO ACTUAL DE LA BD:\n');
  for (const [table, count] of Object.entries(counts)) {
    const icon = count === 0 ? '❌' : '✅';
    console.log(`  ${icon} ${table.padEnd(25)} ${count}`);
  }
}
main().catch(console.error).finally(() => prisma.$disconnect());
