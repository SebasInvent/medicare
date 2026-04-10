import { IsString, IsOptional, IsBoolean, IsNumber, IsObject, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum GIATLevelDto {
  REGISTRADO = 'REGISTRADO',
  VERIFICADO = 'VERIFICADO',
  CAPACITADO = 'CAPACITADO',
  HABILITADO_TELEHEALTH = 'HABILITADO_TELEHEALTH',
  PREMIUM = 'PREMIUM',
}

export class InitCertificationDto {
  @ApiProperty({ description: 'ID del paciente' })
  @IsString()
  patientId: string;
}

export class ValidateBiometricDto {
  @ApiProperty({ description: 'ID del paciente' })
  @IsString()
  patientId: string;

  @ApiProperty({ description: 'Método de verificación' })
  @IsString()
  method: 'facial' | 'facial+voice';

  @ApiProperty({ description: 'Score de coincidencia facial' })
  @IsNumber()
  faceMatchScore: number;

  @ApiPropertyOptional({ description: 'Score de coincidencia de voz' })
  @IsOptional()
  @IsNumber()
  voiceMatchScore?: number;

  @ApiPropertyOptional({ description: 'Score de liveness' })
  @IsOptional()
  @IsNumber()
  livenessScore?: number;
}

export class ValidateDeviceDto {
  @ApiProperty({ description: 'ID del paciente' })
  @IsString()
  patientId: string;

  @ApiProperty({ description: 'Fingerprint del dispositivo' })
  @IsString()
  deviceFingerprint: string;

  @ApiProperty({ description: 'Tipo de dispositivo' })
  @IsString()
  deviceType: 'mobile' | 'tablet' | 'desktop';

  @ApiProperty({ description: 'Sistema operativo' })
  @IsString()
  os: string;

  @ApiPropertyOptional({ description: 'Versión del SO' })
  @IsOptional()
  @IsString()
  osVersion?: string;

  @ApiProperty({ description: 'Navegador' })
  @IsString()
  browser: string;

  @ApiPropertyOptional({ description: 'Versión del navegador' })
  @IsOptional()
  @IsString()
  browserVersion?: string;

  @ApiPropertyOptional({ description: 'Tiene cámara' })
  @IsOptional()
  @IsBoolean()
  hasCamera?: boolean;

  @ApiPropertyOptional({ description: 'Resolución de cámara' })
  @IsOptional()
  @IsString()
  cameraResolution?: string;

  @ApiPropertyOptional({ description: 'Tiene micrófono' })
  @IsOptional()
  @IsBoolean()
  hasMicrophone?: boolean;

  @ApiPropertyOptional({ description: 'Tipo de conexión' })
  @IsOptional()
  @IsString()
  connectionType?: string;

  @ApiPropertyOptional({ description: 'Velocidad de descarga (Mbps)' })
  @IsOptional()
  @IsNumber()
  downloadSpeed?: number;

  @ApiPropertyOptional({ description: 'Velocidad de subida (Mbps)' })
  @IsOptional()
  @IsNumber()
  uploadSpeed?: number;

  @ApiPropertyOptional({ description: 'Latencia (ms)' })
  @IsOptional()
  @IsNumber()
  latency?: number;
}

export class CompleteTutorialDto {
  @ApiProperty({ description: 'ID del paciente' })
  @IsString()
  patientId: string;

  @ApiProperty({ description: 'Código del tutorial' })
  @IsString()
  tutorialCode: string;

  @ApiPropertyOptional({ description: 'Puntaje del quiz' })
  @IsOptional()
  @IsNumber()
  quizScore?: number;

  @ApiPropertyOptional({ description: 'Respuestas del quiz' })
  @IsOptional()
  @IsObject()
  quizAnswers?: Record<string, any>;
}

export class SignConsentDto {
  @ApiProperty({ description: 'ID del paciente' })
  @IsString()
  patientId: string;

  @ApiProperty({ description: 'Versión del consentimiento' })
  @IsString()
  consentVersion: string;

  @ApiProperty({ description: 'ID de la firma biométrica' })
  @IsString()
  signatureId: string;
}

export class UpdateHealthProfileDto {
  @ApiProperty({ description: 'ID del paciente' })
  @IsString()
  patientId: string;

  @ApiPropertyOptional({ description: 'Alergias' })
  @IsOptional()
  @IsString()
  allergies?: string;

  @ApiPropertyOptional({ description: 'Tipo de sangre' })
  @IsOptional()
  @IsString()
  bloodType?: string;

  @ApiPropertyOptional({ description: 'Condiciones crónicas' })
  @IsOptional()
  @IsObject()
  chronicConditions?: string[];
}
