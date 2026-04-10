import { Controller, Post, Body, HttpCode, HttpStatus, Get, Param, NotFoundException, HttpException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { PrismaService } from '../prisma/prisma.service';
import { RekognitionClient, CompareFacesCommand } from '@aws-sdk/client-rekognition';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private prisma: PrismaService,
  ) {}

  // Login para profesionales de salud (con licencia)
  @HttpCode(HttpStatus.OK)
  @Post('login')
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto.license);
  }

  // Login para pacientes (con email y password)
  @HttpCode(HttpStatus.OK)
  @Post('login-patient')
  loginPatient(@Body() body: { email: string; password: string }) {
    return this.authService.loginPatient(body.email, body.password);
  }

  // Login para pacientes (con documento de identidad)
  @HttpCode(HttpStatus.OK)
  @Post('login-patient-doc')
  loginPatientByDoc(@Body() body: { docType: string; docNumber: string }) {
    return this.authService.loginPatientByDoc(body.docType, body.docNumber);
  }

  /**
   * Registro de nuevo paciente (desde app-paciente)
   */
  @Post('register')
  async registerNewPatient(
    @Body() body: {
      email: string;
      password: string;
      firstName: string;
      lastName: string;
      documentType: string;
      documentNumber: string;
      birthDate: string;
      gender: string;
      phone: string;
      address?: string;
      city: string;
    }
  ) {
    const {
      email,
      password,
      firstName,
      lastName,
      documentType,
      documentNumber,
      birthDate,
      gender,
      phone,
      address,
      city,
    } = body;

    // Verificar si ya existe por documento
    const existingByDoc = await this.prisma.patient.findUnique({
      where: { docNumber: documentNumber },
    });

    if (existingByDoc) {
      return {
        success: false,
        message: 'Ya existe un paciente con este número de documento',
      };
    }

    // Verificar si ya existe por email
    const existingByEmail = await this.prisma.patient.findFirst({
      where: { email },
    });

    if (existingByEmail) {
      return {
        success: false,
        message: 'Ya existe un paciente con este correo electrónico',
      };
    }

    // Crear nuevo paciente
    const patient = await this.prisma.patient.create({
      data: {
        docType: documentType as any,
        docNumber: documentNumber,
        firstName,
        lastName,
        birthDate: new Date(birthDate),
        gender: gender as any,
        phone,
        email,
        address,
        city,
      },
    });

    return {
      success: true,
      message: 'Paciente registrado exitosamente',
      patient: {
        id: patient.id,
        firstName: patient.firstName,
        lastName: patient.lastName,
        email: patient.email,
      },
    };
  }

  @Get('test-licenses')
  async getTestLicenses() {
    const practitioners = await this.prisma.practitioner.findMany({
      take: 5,
      select: {
        license: true,
        firstName: true,
        lastName: true,
        specialty: true,
      },
    });
    return {
      message: 'Use any of these licenses to login',
      licenses: practitioners,
    };
  }

  // ============ FACIAL RECOGNITION ENDPOINTS ============

  /**
   * Obtener todos los profesionales con rostro registrado (para app-doctor)
   */
  @Get('registered-faces')
  async getRegisteredFaces() {
    const practitioners = await this.prisma.practitioner.findMany({
      where: {
        faceDescriptor: { not: null }
      },
      select: {
        id: true,
        license: true,
        firstName: true,
        lastName: true,
        specialty: true,
        docNumber: true,
        faceDescriptor: true,
        faceImage: true,
      },
    });

    return {
      count: practitioners.length,
      users: practitioners.map(p => ({
        id: p.id,
        name: `${p.firstName} ${p.lastName}`,
        license: p.license,
        specialty: p.specialty,
        docNumber: p.docNumber,
        descriptor: p.faceDescriptor,
        faceImage: p.faceImage,
      })),
    };
  }

  /**
   * Obtener todos los pacientes con rostro registrado (para app-paciente)
   */
  @Get('registered-patients-faces')
  async getRegisteredPatientsFaces() {
    // Buscar pacientes que tienen biometría registrada
    const patientsWithBiometrics = await this.prisma.patientBiometric.findMany({
      where: {
        OR: [
          { faceDescriptor512: { not: null } },
          { faceDescriptor128: { not: null } },
        ]
      },
      include: {
        patient: {
          select: {
            id: true,
            docNumber: true,
            firstName: true,
            lastName: true,
          }
        }
      }
    });

    return {
      count: patientsWithBiometrics.length,
      users: patientsWithBiometrics.map(pb => ({
        id: pb.patient.id,
        name: `${pb.patient.firstName} ${pb.patient.lastName}`,
        docNumber: pb.patient.docNumber,
        // Usar descriptor 128D (face-api.js) o 512D (InsightFace)
        descriptor: pb.faceDescriptor128 || pb.faceDescriptor512,
        faceImage: pb.faceImage1,
      })),
    };
  }

  /**
   * Registrar rostro de un usuario existente
   */
  @Post('register-face')
  async registerFace(
    @Body() body: { license: string; faceDescriptor: string; faceImage?: string }
  ) {
    const { license, faceDescriptor, faceImage } = body;

    // Buscar practitioner por licencia
    const practitioner = await this.prisma.practitioner.findUnique({
      where: { license },
    });

    if (!practitioner) {
      throw new NotFoundException(`No se encontró usuario con licencia ${license}`);
    }

    // Actualizar con el descriptor facial
    const updated = await this.prisma.practitioner.update({
      where: { license },
      data: {
        faceDescriptor,
        faceImage: faceImage || null,
        faceRegisteredAt: new Date(),
      },
    });

    return {
      success: true,
      message: 'Rostro registrado correctamente',
      user: {
        id: updated.id,
        name: `${updated.firstName} ${updated.lastName}`,
        license: updated.license,
      },
    };
  }

  /**
   * Crear nuevo usuario con registro facial (licencia auto-generada)
   * También crea un Patient record automáticamente (perfil dual)
   */
  @Post('register-new-user')
  async registerNewUser(
    @Body() body: { 
      firstName: string; 
      lastName: string; 
      email?: string;
      specialty?: string;
      role?: string;
      docType?: string;
      docNumber?: string;
      faceDescriptor: string; 
      faceImage?: string 
    }
  ) {
    const { firstName, lastName, email, specialty, role, docType, docNumber, faceDescriptor, faceImage } = body;

    // Generar licencia única según el rol
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    
    // Prefijo según rol
    let prefix = 'MP'; // Medical Professional por defecto
    if (role === 'SUPER_ADMIN' || role === 'ADMIN') prefix = 'ADM';
    else if (role === 'NURSE') prefix = 'ENF';
    else if (role === 'PHARMACIST') prefix = 'FAR';
    else if (role === 'RECEPTIONIST') prefix = 'REC';
    
    const license = `${prefix}-${timestamp}${random}`;

    // Crear nuevo practitioner (con cédula si se provee)
    const practitioner = await this.prisma.practitioner.create({
      data: {
        license,
        firstName,
        lastName,
        specialty: specialty || role || 'General',
        docType: (docType as any) || null,
        docNumber: docNumber || null,
        faceDescriptor,
        faceImage: faceImage || null,
        faceRegisteredAt: new Date(),
      },
    });

    // Auto-crear Patient record (perfil dual: todo profesional es potencial paciente)
    let patientRecord = null;
    if (docNumber) {
      const existingPatient = await this.prisma.patient.findUnique({ where: { docNumber } });
      if (!existingPatient) {
        patientRecord = await this.prisma.patient.create({
          data: {
            docType: (docType as any) || 'CC',
            docNumber,
            firstName,
            lastName,
            birthDate: new Date('1990-01-01'), // Placeholder, se actualiza después
            email: email || null,
          },
        });
        console.log(`✅ Auto-created Patient record for ${firstName} ${lastName} (CC: ${docNumber})`);
      }
    }

    return {
      success: true,
      message: 'Usuario registrado correctamente',
      user: {
        id: practitioner.id,
        name: `${practitioner.firstName} ${practitioner.lastName}`,
        license: practitioner.license,
        specialty: practitioner.specialty,
        role: role || 'DOCTOR',
        docNumber: docNumber || null,
        patientId: patientRecord?.id || null,
      },
    };
  }

  /**
   * Login por reconocimiento facial (sin licencia)
   */
  @Post('login-face')
  async loginByFace(@Body() body: { odescriptor: string }) {
    // Este endpoint recibe el descriptor del rostro capturado
    // La comparación se hace en el frontend por ahora
    // En producción, se haría aquí en el backend
    
    return {
      message: 'Use /registered-faces to get all faces and compare in frontend',
    };
  }

  /**
   * Verificar si un usuario tiene rostro registrado
   */
  @Get('has-face/:license')
  async hasFaceRegistered(@Param('license') license: string) {
    const practitioner = await this.prisma.practitioner.findUnique({
      where: { license },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        faceDescriptor: true,
        faceRegisteredAt: true,
      },
    });

    if (!practitioner) {
      throw new NotFoundException(`No se encontró usuario con licencia ${license}`);
    }

    return {
      hasface: !!practitioner.faceDescriptor,
      registeredAt: practitioner.faceRegisteredAt,
      user: {
        id: practitioner.id,
        name: `${practitioner.firstName} ${practitioner.lastName}`,
      },
    };
  }

  /**
   * Limpiar todos los datos faciales (solo desarrollo)
   */
  @Post('clear-all-faces')
  async clearAllFaces() {
    const result = await this.prisma.practitioner.updateMany({
      where: { faceDescriptor: { not: null } },
      data: {
        faceDescriptor: null,
        faceImage: null,
        faceRegisteredAt: null,
      },
    });

    return {
      success: true,
      message: `Se eliminaron los datos faciales de ${result.count} usuarios`,
      cleared: result.count,
    };
  }

  /**
   * Comparar rostros usando AWS Rekognition
   * Endpoint para verificación de identidad precisa
   */
  @Post('compare-faces')
  async compareFaces(
    @Body() body: { sourceImage: string; targetImage: string }
  ) {
    const { sourceImage, targetImage } = body;

    if (!sourceImage || !targetImage) {
      return {
        success: false,
        matched: false,
        similarity: 0,
        error: 'Se requieren sourceImage y targetImage',
      };
    }

    try {
      const client = new RekognitionClient({
        region: process.env.AWS_REGION || 'us-east-1',
        credentials: {
          accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
        },
      });

      // Limpiar base64 (quitar prefijo data:image/...)
      const cleanSource = sourceImage.replace(/^data:image\/\w+;base64,/, '');
      const cleanTarget = targetImage.replace(/^data:image\/\w+;base64,/, '');

      const command = new CompareFacesCommand({
        SourceImage: { Bytes: Buffer.from(cleanSource, 'base64') },
        TargetImage: { Bytes: Buffer.from(cleanTarget, 'base64') },
        SimilarityThreshold: 70,
      });

      const response = await client.send(command);

      if (response.FaceMatches && response.FaceMatches.length > 0) {
        const similarity = response.FaceMatches[0].Similarity || 0;
        return {
          success: true,
          matched: similarity >= 80,
          similarity,
          confidence: similarity,
        };
      }

      return {
        success: true,
        matched: false,
        similarity: 0,
        confidence: 0,
        message: 'No se encontró coincidencia',
      };

    } catch (error: any) {
      console.error('AWS Rekognition error:', error.message);
      return {
        success: false,
        matched: false,
        similarity: 0,
        error: error.message,
      };
    }
  }

  /**
   * Comparar rostro contra todos los usuarios registrados
   * Retorna el usuario con mayor similitud
   */
  @Post('verify-face')
  async verifyFace(
    @Body() body: { faceImage: string }
  ) {
    const { faceImage } = body;

    if (!faceImage) {
      return {
        success: false,
        matched: false,
        user: null,
        error: 'Se requiere faceImage',
      };
    }

    // Obtener usuarios con imagen facial
    const users = await this.prisma.practitioner.findMany({
      where: { faceImage: { not: null } },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        license: true,
        specialty: true,
        faceImage: true,
      },
    });

    if (users.length === 0) {
      return {
        success: false,
        matched: false,
        user: null,
        error: 'No hay usuarios con rostro registrado',
      };
    }

    try {
      const client = new RekognitionClient({
        region: process.env.AWS_REGION || 'us-east-1',
        credentials: {
          accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
        },
      });

      const cleanSource = faceImage.replace(/^data:image\/\w+;base64,/, '');
      let bestMatch: { user: any; similarity: number } | null = null;

      // Comparar con cada usuario
      for (const user of users) {
        try {
          const cleanTarget = user.faceImage!.replace(/^data:image\/\w+;base64,/, '');

          const command = new CompareFacesCommand({
            SourceImage: { Bytes: Buffer.from(cleanSource, 'base64') },
            TargetImage: { Bytes: Buffer.from(cleanTarget, 'base64') },
            SimilarityThreshold: 70,
          });

          const response = await client.send(command);

          if (response.FaceMatches && response.FaceMatches.length > 0) {
            const similarity = response.FaceMatches[0].Similarity || 0;
            if (!bestMatch || similarity > bestMatch.similarity) {
              bestMatch = {
                user: {
                  id: user.id,
                  name: `${user.firstName} ${user.lastName}`,
                  license: user.license,
                  specialty: user.specialty,
                },
                similarity,
              };
            }
          }
        } catch (e) {
          // Continuar con el siguiente usuario si hay error
          console.warn(`Error comparing with user ${user.id}:`, e);
        }
      }

      // Umbral de 75% para tolerar diferencias entre cámaras (PC vs móvil)
      if (bestMatch && bestMatch.similarity >= 75) {
        return {
          success: true,
          matched: true,
          user: bestMatch.user,
          similarity: bestMatch.similarity,
          confidence: bestMatch.similarity,
        };
      }

      return {
        success: true,
        matched: false,
        user: null,
        similarity: bestMatch?.similarity || 0,
        message: `No se encontró coincidencia suficiente (mejor: ${bestMatch?.similarity?.toFixed(1) || 0}%)`,
      };

    } catch (error: any) {
      console.error('AWS Rekognition error:', error.message);
      return {
        success: false,
        matched: false,
        user: null,
        error: error.message,
      };
    }
  }

  // ============ PATIENT REGISTRATION ENDPOINTS ============

  /**
   * Verificar si un paciente ya existe por número de cédula
   */
  @Get('check-patient/:docNumber')
  async checkPatient(@Param('docNumber') docNumber: string) {
    const patient = await this.prisma.patient.findUnique({
      where: { docNumber },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        biometricRegistered: true,
      },
    });

    return {
      exists: !!patient,
      patient: patient ? {
        id: patient.id,
        name: `${patient.firstName} ${patient.lastName}`,
        hasBiometric: patient.biometricRegistered,
      } : null,
    };
  }

  /**
   * Registrar nuevo paciente con datos biométricos
   */
  @Post('register-patient')
  async registerPatient(
    @Body() body: {
      docType: string;
      docNumber: string;
      firstName: string;
      lastName: string;
      birthDate: string;
      gender: string;
      phone: string;
      city: string;
      department?: string;
      bloodType?: string;
      faceImages: string[];
      faceDescriptors: string[];
      voiceSamples?: string[];
    }
  ) {
    const {
      docType,
      docNumber,
      firstName,
      lastName,
      birthDate,
      gender,
      phone,
      city,
      department,
      bloodType,
      faceImages,
      faceDescriptors,
    } = body;

    // Verificar si ya existe
    const existing = await this.prisma.patient.findUnique({
      where: { docNumber },
    });

    if (existing) {
      return {
        success: false,
        message: 'Este paciente ya está registrado',
        patient: {
          id: existing.id,
          name: `${existing.firstName} ${existing.lastName}`,
        },
      };
    }

    // Crear nuevo paciente
    const patient = await this.prisma.patient.create({
      data: {
        docType: docType as any,
        docNumber,
        firstName,
        lastName,
        birthDate: new Date(birthDate),
        gender,
        phone,
        city,
        department: department || 'Colombia',
        bloodType,
        biometricRegistered: true,
        faceRegisteredAt: new Date(),
        // Guardar el primer descriptor como principal
        // Los demás se pueden guardar en una tabla separada si es necesario
      },
    });

    // TODO: Guardar faceImages y faceDescriptors en tabla separada FaceData

    return {
      success: true,
      message: 'Paciente registrado exitosamente',
      patient: {
        id: patient.id,
        name: `${patient.firstName} ${patient.lastName}`,
        docNumber: patient.docNumber,
      },
    };
  }

  // GET /auth/biometrics-registered - Obtener usuarios con biometría registrada
  @Get('biometrics-registered')
  async getBiometricsRegistered() {
    // Obtener profesionales con biometría
    const practitioners = await this.prisma.practitioner.findMany({
      where: {
        faceDescriptor: { not: null },
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        license: true,
        specialty: true,
        faceDescriptor: true,
        faceImage: true,
      },
    });

    // Obtener pacientes con biometría
    const patients = await this.prisma.patient.findMany({
      where: {
        biometricRegistered: true,
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        docNumber: true,
      },
    });

    return {
      count: practitioners.length + patients.length,
      practitioners: practitioners.map(p => ({
        id: p.id,
        name: `${p.firstName} ${p.lastName}`,
        license: p.license,
        specialty: p.specialty,
        embedding512: p.faceDescriptor,
        faceImage: p.faceImage,
      })),
      patients: patients.map(p => ({
        id: p.id,
        name: `${p.firstName} ${p.lastName}`,
        docNumber: p.docNumber,
      })),
    };
  }

  /**
   * GIAT - Registrar biometría facial de un paciente ya existente
   * Se usa desde la app-paciente en el flujo de certificación GIAT
   */
  @Post('giat-register-biometric')
  async giatRegisterBiometric(
    @Body() body: {
      patientId: string;
      faceDescriptor: string;   // 128D face-api.js descriptor (JSON string)
      faceImages: string[];     // Base64 images (up to 5)
    }
  ) {
    const { patientId, faceDescriptor, faceImages } = body;

    // Verificar que el paciente existe
    const patient = await this.prisma.patient.findUnique({ where: { id: patientId } });
    if (!patient) {
      throw new HttpException('Paciente no encontrado', HttpStatus.NOT_FOUND);
    }

    // Upsert PatientBiometric
    const biometric = await this.prisma.patientBiometric.upsert({
      where: { patientId },
      create: {
        patientId,
        faceDescriptor128: faceDescriptor,
        faceImage1: faceImages[0] || null,
        faceImage2: faceImages[1] || null,
        faceImage3: faceImages[2] || null,
        faceImage4: faceImages[3] || null,
        faceImage5: faceImages[4] || null,
        faceQuality: 'HIGH',
        registrationMethod: 'MANUAL',
      },
      update: {
        faceDescriptor128: faceDescriptor,
        faceImage1: faceImages[0] || null,
        faceImage2: faceImages[1] || null,
        faceImage3: faceImages[2] || null,
        faceImage4: faceImages[3] || null,
        faceImage5: faceImages[4] || null,
        faceQuality: 'HIGH',
      },
    });

    // Marcar al paciente como biometricRegistered
    await this.prisma.patient.update({
      where: { id: patientId },
      data: {
        biometricRegistered: true,
        faceRegisteredAt: new Date(),
      },
    });

    return {
      success: true,
      message: 'Biometría facial registrada exitosamente',
      biometricId: biometric.id,
    };
  }

  // Endpoint para crear pacientes de prueba (solo desarrollo)
  @Post('seed-test-patients')
  async seedTestPatients() {
    const testPatients = [
      { docType: 'CC', docNumber: '1234567890', firstName: 'Juan', lastName: 'Pérez', birthDate: new Date('1985-03-15') },
      { docType: 'CC', docNumber: '0987654321', firstName: 'María', lastName: 'González', birthDate: new Date('1990-07-22') },
      { docType: 'CC', docNumber: '1122334455', firstName: 'Carlos', lastName: 'Rodríguez', birthDate: new Date('1978-11-30') },
      { docType: 'CC', docNumber: '5566778899', firstName: 'Ana', lastName: 'Martínez', birthDate: new Date('1995-05-18') },
      { docType: 'CC', docNumber: '9988776655', firstName: 'Luis', lastName: 'López', birthDate: new Date('1982-09-25') },
    ];

    const created = [];
    for (const p of testPatients) {
      try {
        const patient = await this.prisma.patient.upsert({
          where: { docNumber: p.docNumber },
          update: {},
          create: {
            docType: p.docType as any,
            docNumber: p.docNumber,
            firstName: p.firstName,
            lastName: p.lastName,
            birthDate: p.birthDate,
          },
        });
        created.push({ id: patient.id, name: `${patient.firstName} ${patient.lastName}`, docNumber: patient.docNumber });
      } catch (e: any) {
        console.log(`Error creating patient ${p.docNumber}:`, e.message);
      }
    }

    return { success: true, created, count: created.length };
  }
}