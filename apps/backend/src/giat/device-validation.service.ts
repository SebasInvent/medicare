import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ValidateDeviceDto } from './dto/giat.dto';

@Injectable()
export class DeviceValidationService {
  constructor(private prisma: PrismaService) {}

  async validateDevice(dto: ValidateDeviceDto, certificationId: string) {
    // Verificar requisitos mínimos
    const validation = this.checkRequirements(dto);

    if (!validation.passed) {
      return {
        success: false,
        errors: validation.errors,
        device: null,
      };
    }

    // Crear o actualizar registro de dispositivo
    const device = await this.prisma.deviceValidation.upsert({
      where: {
        patientId_deviceFingerprint: {
          patientId: dto.patientId,
          deviceFingerprint: dto.deviceFingerprint,
        },
      },
      update: {
        deviceType: dto.deviceType,
        os: dto.os,
        osVersion: dto.osVersion,
        browser: dto.browser,
        browserVersion: dto.browserVersion,
        hasCamera: dto.hasCamera ?? false,
        cameraResolution: dto.cameraResolution,
        hasMicrophone: dto.hasMicrophone ?? false,
        connectionType: dto.connectionType,
        downloadSpeed: dto.downloadSpeed,
        uploadSpeed: dto.uploadSpeed,
        latency: dto.latency,
        isApproved: validation.passed,
        approvedAt: validation.passed ? new Date() : null,
        trustScore: validation.score,
        isTrusted: validation.score >= 70,
        lastUsedAt: new Date(),
        usageCount: { increment: 1 },
        certificationId,
      },
      create: {
        patientId: dto.patientId,
        deviceFingerprint: dto.deviceFingerprint,
        deviceType: dto.deviceType,
        os: dto.os,
        osVersion: dto.osVersion,
        browser: dto.browser,
        browserVersion: dto.browserVersion,
        hasCamera: dto.hasCamera ?? false,
        cameraResolution: dto.cameraResolution,
        hasMicrophone: dto.hasMicrophone ?? false,
        connectionType: dto.connectionType,
        downloadSpeed: dto.downloadSpeed,
        uploadSpeed: dto.uploadSpeed,
        latency: dto.latency,
        isApproved: validation.passed,
        approvedAt: validation.passed ? new Date() : null,
        trustScore: validation.score,
        isTrusted: validation.score >= 70,
        certificationId,
      },
    });

    // Actualizar certificación si el dispositivo fue aprobado
    if (validation.passed) {
      await this.prisma.gIATCertification.update({
        where: { id: certificationId },
        data: {
          deviceValidated: true,
          deviceValidatedAt: new Date(),
          deviceInfo: {
            fingerprint: dto.deviceFingerprint,
            type: dto.deviceType,
            os: dto.os,
            browser: dto.browser,
            camera: dto.cameraResolution,
            connection: dto.connectionType,
          },
        },
      });
    }

    return {
      success: validation.passed,
      errors: validation.errors,
      device,
      score: validation.score,
    };
  }

  private checkRequirements(dto: ValidateDeviceDto): {
    passed: boolean;
    score: number;
    errors: string[];
  } {
    const errors: string[] = [];
    let score = 0;

    // Cámara (obligatoria para telehealth)
    if (dto.hasCamera) {
      score += 30;
      // Verificar resolución mínima
      if (dto.cameraResolution) {
        const [width] = dto.cameraResolution.split('x').map(Number);
        if (width >= 1280) {
          score += 10;
        } else if (width >= 720) {
          score += 5;
        } else {
          errors.push('Resolución de cámara insuficiente (mínimo 720p)');
        }
      }
    } else {
      errors.push('Se requiere cámara para telehealth');
    }

    // Micrófono (obligatorio)
    if (dto.hasMicrophone) {
      score += 20;
    } else {
      errors.push('Se requiere micrófono para telehealth');
    }

    // Conexión (mínimo 2 Mbps)
    if (dto.downloadSpeed) {
      if (dto.downloadSpeed >= 5) {
        score += 20;
      } else if (dto.downloadSpeed >= 2) {
        score += 10;
      } else {
        errors.push('Velocidad de conexión insuficiente (mínimo 2 Mbps)');
      }
    }

    // Latencia (máximo 200ms)
    if (dto.latency) {
      if (dto.latency <= 100) {
        score += 10;
      } else if (dto.latency <= 200) {
        score += 5;
      } else {
        errors.push('Latencia de conexión muy alta (máximo 200ms)');
      }
    }

    // Navegador compatible
    const compatibleBrowsers = ['chrome', 'safari', 'edge', 'firefox'];
    if (compatibleBrowsers.some((b) => dto.browser.toLowerCase().includes(b))) {
      score += 10;
    } else {
      errors.push('Navegador no compatible (use Chrome, Safari, Edge o Firefox)');
    }

    return {
      passed: errors.length === 0 && score >= 50,
      score,
      errors,
    };
  }

  async getApprovedDevices(patientId: string) {
    return this.prisma.deviceValidation.findMany({
      where: {
        patientId,
        isApproved: true,
      },
      orderBy: { lastUsedAt: 'desc' },
    });
  }

  async revokeDevice(patientId: string, deviceFingerprint: string) {
    return this.prisma.deviceValidation.update({
      where: {
        patientId_deviceFingerprint: {
          patientId,
          deviceFingerprint,
        },
      },
      data: {
        isApproved: false,
        isTrusted: false,
        rejectionReason: 'Revocado por el usuario',
      },
    });
  }
}
