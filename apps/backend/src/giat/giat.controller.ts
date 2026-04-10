import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { GiatService } from './giat.service';
import { DeviceValidationService } from './device-validation.service';
import { TutorialService } from './tutorial.service';
import {
  InitCertificationDto,
  ValidateBiometricDto,
  ValidateDeviceDto,
  CompleteTutorialDto,
  SignConsentDto,
  UpdateHealthProfileDto,
  GIATLevelDto,
} from './dto/giat.dto';

@ApiTags('GIAT - Gestión Integral de Acceso a Tecnología')
@Controller('giat')
export class GiatController {
  constructor(
    private readonly giatService: GiatService,
    private readonly deviceValidation: DeviceValidationService,
    private readonly tutorialService: TutorialService,
  ) {}

  @Post('init')
  @ApiOperation({ summary: 'Iniciar proceso de certificación GIAT' })
  @ApiResponse({ status: 201, description: 'Certificación iniciada' })
  initCertification(@Body() dto: InitCertificationDto) {
    return this.giatService.initCertification(dto);
  }

  @Get('certification/:patientId')
  @ApiOperation({ summary: 'Obtener estado de certificación GIAT' })
  getCertification(@Param('patientId') patientId: string) {
    return this.giatService.getCertification(patientId);
  }

  @Post('validate/biometric')
  @ApiOperation({ summary: 'Validar biometría del paciente' })
  validateBiometric(@Body() dto: ValidateBiometricDto) {
    return this.giatService.validateBiometric(dto);
  }

  @Post('validate/device')
  @ApiOperation({ summary: 'Validar dispositivo del paciente' })
  async validateDevice(@Body() dto: ValidateDeviceDto) {
    const cert = await this.giatService.getCertification(dto.patientId);
    return this.deviceValidation.validateDevice(dto, cert.id);
  }

  @Get('devices/:patientId')
  @ApiOperation({ summary: 'Obtener dispositivos aprobados' })
  getApprovedDevices(@Param('patientId') patientId: string) {
    return this.deviceValidation.getApprovedDevices(patientId);
  }

  @Get('tutorials')
  @ApiOperation({ summary: 'Obtener lista de tutoriales' })
  getTutorials() {
    return this.tutorialService.getTutorials();
  }

  @Get('tutorials/progress/:patientId')
  @ApiOperation({ summary: 'Obtener progreso de tutoriales del paciente' })
  getTutorialProgress(@Param('patientId') patientId: string) {
    return this.tutorialService.getTutorialProgress(patientId);
  }

  @Post('tutorials/start')
  @ApiOperation({ summary: 'Iniciar un tutorial' })
  startTutorial(
    @Body() body: { patientId: string; tutorialCode: string },
  ) {
    return this.tutorialService.startTutorial(body.patientId, body.tutorialCode);
  }

  @Post('tutorials/complete')
  @ApiOperation({ summary: 'Completar un tutorial' })
  async completeTutorial(@Body() dto: CompleteTutorialDto) {
    const cert = await this.giatService.getCertification(dto.patientId);
    return this.tutorialService.completeTutorial(dto, cert.id);
  }

  @Post('consent/sign')
  @ApiOperation({ summary: 'Firmar consentimiento informado' })
  signConsent(@Body() dto: SignConsentDto) {
    return this.giatService.signConsent(dto);
  }

  @Post('health-profile')
  @ApiOperation({ summary: 'Actualizar perfil de salud' })
  updateHealthProfile(@Body() dto: UpdateHealthProfileDto) {
    return this.giatService.updateHealthProfile(dto);
  }

  @Post('certificate/issue/:patientId')
  @ApiOperation({ summary: 'Emitir certificado GIAT' })
  issueCertificate(@Param('patientId') patientId: string) {
    return this.giatService.issueCertificate(patientId);
  }

  @Get('check-access/:patientId')
  @ApiOperation({ summary: 'Verificar acceso a un nivel GIAT' })
  checkAccess(
    @Param('patientId') patientId: string,
    @Query('level') level: GIATLevelDto,
  ) {
    return this.giatService.checkAccess(patientId, level as any);
  }

  @Post('tutorials/seed')
  @ApiOperation({ summary: 'Crear tutoriales predeterminados (admin)' })
  seedTutorials() {
    return this.tutorialService.seedTutorials();
  }
}
