import { IsString, IsOptional, IsArray, IsEnum, IsNumber, ValidateNested, IsObject } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum RiskLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export class TriageResponseDto {
  @ApiProperty({ description: 'ID de la pregunta' })
  @IsString()
  questionId: string;

  @ApiProperty({ description: 'Respuesta del paciente' })
  @IsString()
  answer: string;

  @ApiPropertyOptional({ description: 'Timestamp de la respuesta' })
  @IsOptional()
  timestamp?: Date;
}

export class CreateTriageSessionDto {
  @ApiProperty({ description: 'ID del paciente' })
  @IsString()
  patientId: string;

  @ApiPropertyOptional({ description: 'Respuestas de la encuesta' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TriageResponseDto)
  responses?: TriageResponseDto[];

  @ApiPropertyOptional({ description: 'Síntomas detectados' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  symptoms?: string[];

  @ApiPropertyOptional({ description: 'Transcripción de voz' })
  @IsOptional()
  @IsString()
  voiceTranscript?: string;
}

export class UpdateTriageSessionDto {
  @ApiPropertyOptional({ description: 'Respuestas de la encuesta' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TriageResponseDto)
  responses?: TriageResponseDto[];

  @ApiPropertyOptional({ description: 'Síntomas detectados' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  symptoms?: string[];

  @ApiPropertyOptional({ description: 'Transcripción de voz' })
  @IsOptional()
  @IsString()
  voiceTranscript?: string;

  @ApiPropertyOptional({ description: 'Estado de la sesión' })
  @IsOptional()
  @IsString()
  status?: string;
}

export class AnalyzeTriageDto {
  @ApiProperty({ description: 'ID de la sesión de triage' })
  @IsString()
  sessionId: string;

  @ApiPropertyOptional({ description: 'Modelo de IA a usar' })
  @IsOptional()
  @IsString()
  aiModel?: string; // 'gpt-4', 'claude', 'ollama'
}

export class TriageQuestionDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  text: string;

  @ApiProperty()
  type: 'single' | 'multiple' | 'scale' | 'text' | 'voice';

  @ApiPropertyOptional()
  options?: string[];

  @ApiPropertyOptional()
  category?: string;

  @ApiPropertyOptional()
  followUpQuestionId?: string;

  @ApiPropertyOptional()
  condition?: {
    questionId: string;
    answer: string;
  };
}
