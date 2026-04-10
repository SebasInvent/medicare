import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GIATLevel } from '@prisma/client';
import {
  InitCertificationDto,
  ValidateBiometricDto,
  SignConsentDto,
  UpdateHealthProfileDto,
} from './dto/giat.dto';
import { DeviceValidationService } from './device-validation.service';
import { TutorialService } from './tutorial.service';

@Injectable()
export class GiatService {
  constructor(
    private prisma: PrismaService,
    private deviceValidation: DeviceValidationService,
    private tutorialService: TutorialService,
  ) {}

  async initCertification(dto: InitCertificationDto) {
    const patient = await this.prisma.patient.findUnique({
      where: { id: dto.patientId },
    });

    if (!patient) {
      throw new NotFoundException('Paciente no encontrado');
    }

    // Verificar si ya tiene certificación
    const existing = await this.prisma.gIATCertification.findUnique({
      where: { patientId: dto.patientId },
    });

    if (existing) {
      return existing;
    }

    // Crear nueva certificación
    return this.prisma.gIATCertification.create({
      data: {
        patientId: dto.patientId,
        level: GIATLevel.REGISTRADO,
      },
    });
  }

  async getCertification(patientId: string) {
    const cert = await this.prisma.gIATCertification.findUnique({
      where: { patientId },
      include: {
        validationHistory: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        devices: {
          where: { isApproved: true },
        },
      },
    });

    if (!cert) {
      throw new NotFoundException('Certificación no encontrada');
    }

    return cert;
  }

  async validateBiometric(dto: ValidateBiometricDto) {
    const cert = await this.getCertification(dto.patientId);

    // Verificar score mínimo
    const minScore = 0.85;
    if (dto.faceMatchScore < minScore) {
      await this.recordValidation(cert.id, 'BIOMETRIC_FACE', false, dto.faceMatchScore, {
        reason: 'Score de coincidencia facial insuficiente',
      });
      throw new BadRequestException('Verificación facial fallida. Por favor intente de nuevo.');
    }

    // Registrar validación exitosa
    await this.recordValidation(cert.id, 'BIOMETRIC_FACE', true, dto.faceMatchScore, {
      method: dto.method,
      livenessScore: dto.livenessScore,
    });

    // Actualizar certificación
    const updated = await this.prisma.gIATCertification.update({
      where: { id: cert.id },
      data: {
        biometricVerified: true,
        biometricVerifiedAt: new Date(),
        biometricMethod: dto.method,
        level: this.calculateLevel({
          ...cert,
          biometricVerified: true,
        }),
      },
    });

    return {
      success: true,
      certification: updated,
      message: 'Verificación biométrica completada',
    };
  }

  async signConsent(dto: SignConsentDto) {
    const cert = await this.getCertification(dto.patientId);

    // Registrar validación
    await this.recordValidation(cert.id, 'CONSENT_SIGNATURE', true, 100, {
      version: dto.consentVersion,
      signatureId: dto.signatureId,
    });

    // Actualizar certificación
    const updated = await this.prisma.gIATCertification.update({
      where: { id: cert.id },
      data: {
        consentSigned: true,
        consentSignedAt: new Date(),
        consentSignatureId: dto.signatureId,
        consentVersion: dto.consentVersion,
        level: this.calculateLevel({
          ...cert,
          consentSigned: true,
        }),
      },
    });

    return {
      success: true,
      certification: updated,
      message: 'Consentimiento firmado correctamente',
    };
  }

  async updateHealthProfile(dto: UpdateHealthProfileDto) {
    const cert = await this.getCertification(dto.patientId);

    // Actualizar datos del paciente
    await this.prisma.patient.update({
      where: { id: dto.patientId },
      data: {
        allergies: dto.allergies,
        bloodType: dto.bloodType,
      },
    });

    // Registrar validación
    await this.recordValidation(cert.id, 'HEALTH_PROFILE', true, 100, {
      updated: ['allergies', 'bloodType', 'chronicConditions'].filter(
        (k) => dto[k as keyof UpdateHealthProfileDto]
      ),
    });

    // Actualizar certificación
    const updated = await this.prisma.gIATCertification.update({
      where: { id: cert.id },
      data: {
        healthProfileComplete: true,
        healthProfileAt: new Date(),
        level: this.calculateLevel({
          ...cert,
          healthProfileComplete: true,
        }),
      },
    });

    return {
      success: true,
      certification: updated,
      message: 'Perfil de salud actualizado',
    };
  }

  async issueCertificate(patientId: string) {
    const cert = await this.getCertification(patientId);

    // Verificar que tiene nivel HABILITADO_TELEHEALTH
    if (cert.level !== GIATLevel.HABILITADO_TELEHEALTH && cert.level !== GIATLevel.PREMIUM) {
      throw new BadRequestException(
        'Debe completar todos los pasos de certificación antes de emitir el certificado'
      );
    }

    // Generar número de certificado
    const certNumber = `GIAT-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

    // Fecha de expiración (12 meses)
    const expiresAt = new Date();
    expiresAt.setFullYear(expiresAt.getFullYear() + 1);

    const updated = await this.prisma.gIATCertification.update({
      where: { id: cert.id },
      data: {
        certificateNumber: certNumber,
        certificateIssuedAt: new Date(),
        certificateExpiresAt: expiresAt,
      },
    });

    return {
      success: true,
      certification: updated,
      certificate: {
        number: certNumber,
        issuedAt: updated.certificateIssuedAt,
        expiresAt: updated.certificateExpiresAt,
        level: updated.level,
      },
    };
  }

  async checkAccess(patientId: string, requiredLevel: GIATLevel) {
    try {
      const cert = await this.getCertification(patientId);
      
      const levelOrder = [
        GIATLevel.REGISTRADO,
        GIATLevel.VERIFICADO,
        GIATLevel.CAPACITADO,
        GIATLevel.HABILITADO_TELEHEALTH,
        GIATLevel.PREMIUM,
      ];

      const currentIndex = levelOrder.indexOf(cert.level);
      const requiredIndex = levelOrder.indexOf(requiredLevel);

      return {
        hasAccess: currentIndex >= requiredIndex,
        currentLevel: cert.level,
        requiredLevel,
        missingSteps: this.getMissingSteps(cert),
      };
    } catch {
      return {
        hasAccess: false,
        currentLevel: null,
        requiredLevel,
        missingSteps: ['Iniciar certificación GIAT'],
      };
    }
  }

  private calculateLevel(cert: any): GIATLevel {
    // PREMIUM: Wearables conectados (futuro)
    // HABILITADO_TELEHEALTH: Todo completado
    if (
      cert.biometricVerified &&
      cert.tutorialCompleted &&
      cert.deviceValidated &&
      cert.consentSigned &&
      cert.healthProfileComplete
    ) {
      return GIATLevel.HABILITADO_TELEHEALTH;
    }

    // CAPACITADO: Tutorial completado
    if (cert.biometricVerified && cert.tutorialCompleted) {
      return GIATLevel.CAPACITADO;
    }

    // VERIFICADO: Biometría verificada
    if (cert.biometricVerified) {
      return GIATLevel.VERIFICADO;
    }

    return GIATLevel.REGISTRADO;
  }

  private getMissingSteps(cert: any): string[] {
    const steps: string[] = [];

    if (!cert.biometricVerified) {
      steps.push('Completar verificación biométrica');
    }
    if (!cert.tutorialCompleted) {
      steps.push('Completar tutorial de capacitación');
    }
    if (!cert.deviceValidated) {
      steps.push('Validar dispositivo');
    }
    if (!cert.consentSigned) {
      steps.push('Firmar consentimiento informado');
    }
    if (!cert.healthProfileComplete) {
      steps.push('Completar perfil de salud');
    }

    return steps;
  }

  private async recordValidation(
    certificationId: string,
    type: string,
    passed: boolean,
    score: number,
    details: any,
  ) {
    return this.prisma.gIATValidation.create({
      data: {
        certificationId,
        type: type as any,
        passed,
        score,
        details,
        completedAt: new Date(),
      },
    });
  }
}
