import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async login(license: string) {
    console.log('🔍 Login attempt with license:', license);
    
    const practitioner = await this.prisma.practitioner.findUnique({
      where: { license },
      include: { user: true },
    });
    
    console.log('🔍 Practitioner found:', JSON.stringify(practitioner));
    
    if (!practitioner) {
      console.log('❌ Practitioner NOT found');
      throw new UnauthorizedException('Licencia no encontrada o incorrecta.');
    }
    
    if (!practitioner.firstName || !practitioner.lastName) {
      console.error('❌ Practitioner missing firstName or lastName:', practitioner);
      throw new UnauthorizedException('Datos del profesional incompletos.');
    }
    
    console.log('✅ Practitioner OK, creating response...');
    
    // Obtener rol del usuario asociado o asignar por defecto
    const role = practitioner.user?.role || 'DOCTOR';
    const userName = `${practitioner.firstName} ${practitioner.lastName}`;
    
    const payload = {
      sub: practitioner.id,
      name: practitioner.firstName,
      lastName: practitioner.lastName,
      license: practitioner.license,
      specialty: practitioner.specialty,
      role: role,
      userId: null,
      scope: 'read:dashboard',
    };
    
    const userResponse = {
      id: practitioner.id,
      name: userName,
      license: practitioner.license,
      specialty: practitioner.specialty,
      role: role,
    };
    
    console.log('✅ Returning user:', userResponse);
    
    return {
      access_token: this.jwtService.sign(payload),
      user: userResponse,
    };
  }

  async validateUser(payload: any) {
    const practitioner = await this.prisma.practitioner.findUnique({
      where: { id: payload.sub },
      include: { user: true },
    });
    
    if (!practitioner) {
      throw new UnauthorizedException('Usuario no válido');
    }
    
    return {
      id: practitioner.id,
      name: `${practitioner.firstName} ${practitioner.lastName}`,
      license: practitioner.license,
      specialty: practitioner.specialty,
      role: practitioner.user?.role || 'DOCTOR',
    };
  }

  async getRegisteredUsers() {
    console.log('📋 Getting registered users for facial recognition');
    
    const practitioners = await this.prisma.practitioner.findMany({
      where: {
        faceDescriptor: { not: null },
      },
      include: { user: true },
    });

    console.log(`✅ Found ${practitioners.length} users with facial data`);

    return practitioners.map(p => ({
      id: p.id,
      name: `${p.firstName} ${p.lastName}`,
      license: p.license,
      specialty: p.specialty,
      descriptor: p.faceDescriptor,
      faceImage: p.faceImage,
      role: p.user?.role || 'DOCTOR',
    }));
  }

  async registerFace(practitionerId: string, faceDescriptor: string, faceImage?: string) {
    console.log(`📝 Registering face for practitioner: ${practitionerId}`);
    
    const updated = await this.prisma.practitioner.update({
      where: { id: practitionerId },
      data: {
        faceDescriptor,
        faceImage,
        updatedAt: new Date(),
      },
    });

    console.log(`✅ Face registered for: ${updated.firstName} ${updated.lastName}`);

    return {
      success: true,
      practitionerId: updated.id,
      name: `${updated.firstName} ${updated.lastName}`,
    };
  }

  // ============ PATIENT LOGIN ============

  async loginPatient(email: string, password: string) {
    console.log('🔍 Patient login attempt with email:', email);
    
    // Buscar usuario por email
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { patient: true },
    });
    
    if (!user) {
      console.log('❌ User NOT found');
      throw new UnauthorizedException('Credenciales incorrectas');
    }

    // Verificar que tenga un Patient record asociado (perfil dual: cualquier rol puede ser paciente)
    if (!user.patient) {
      console.log('❌ User has no Patient profile:', user.role);
      throw new UnauthorizedException('No tiene perfil de paciente asociado');
    }

    // Verificar contraseña (en producción usar bcrypt)
    // Por ahora aceptamos cualquier password para desarrollo
    // TODO: Implementar hash de contraseña
    if (password !== 'Test123!' && user.password && user.password !== password) {
      console.log('❌ Invalid password');
      throw new UnauthorizedException('Credenciales incorrectas');
    }
    
    console.log(`✅ Patient login OK (primary role: ${user.role})`);
    
    const payload = {
      sub: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: 'PATIENT', // En contexto paciente, siempre rol PATIENT
      primaryRole: user.role,
      patientId: user.patient.id,
      scope: 'patient:access',
    };
    
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: 'PATIENT',
        primaryRole: user.role,
        patientId: user.patient.id,
        giatCertified: user.patient.biometricRegistered || false,
      },
    };
  }

  async loginPatientByDoc(docType: string, docNumber: string) {
    console.log('🔍 Patient login by document:', docType, docNumber);
    
    const patient = await this.prisma.patient.findUnique({
      where: { docNumber },
      include: { user: true },
    });
    
    if (!patient) {
      console.log('❌ Patient NOT found');
      throw new UnauthorizedException('Paciente no encontrado con esa cédula');
    }
    
    // Verificar si esta persona también es practitioner (perfil dual)
    const practitioner = await this.prisma.practitioner.findUnique({
      where: { docNumber },
    });
    
    const primaryRole = patient.user?.role || 'PATIENT';
    console.log(`✅ Patient found: ${patient.firstName} ${patient.lastName} (primary role: ${primaryRole}, also practitioner: ${!!practitioner})`);
    
    const payload = {
      sub: patient.user?.id || patient.id,
      patientId: patient.id,
      firstName: patient.firstName,
      lastName: patient.lastName,
      docNumber: patient.docNumber,
      role: 'PATIENT', // En contexto paciente, siempre rol PATIENT
      primaryRole: primaryRole, // Rol principal real del usuario
      practitionerId: practitioner?.id || null,
      scope: 'patient:access',
    };
    
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: patient.id,
        patientId: patient.id,
        firstName: patient.firstName,
        lastName: patient.lastName,
        docNumber: patient.docNumber,
        role: 'PATIENT', // En esta app siempre es paciente
        primaryRole: primaryRole,
        giatCertified: patient.biometricRegistered || false,
      },
    };
  }
}
