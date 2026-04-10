import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { TriageService } from './triage.service';
import {
  CreateTriageSessionDto,
  UpdateTriageSessionDto,
  AnalyzeTriageDto,
} from './dto/create-triage.dto';

@ApiTags('Triage IA')
@Controller('triage')
export class TriageController {
  constructor(private readonly triageService: TriageService) {}

  @Post()
  @ApiOperation({ summary: 'Iniciar nueva sesión de triage' })
  @ApiResponse({ status: 201, description: 'Sesión creada exitosamente' })
  create(@Body() createTriageDto: CreateTriageSessionDto) {
    return this.triageService.create(createTriageDto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todas las sesiones de triage' })
  findAll(@Query('patientId') patientId?: string) {
    return this.triageService.findAll(patientId);
  }

  @Get('questions')
  @ApiOperation({ summary: 'Obtener preguntas del cuestionario de triage' })
  getQuestions() {
    return this.triageService.getQuestions();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener una sesión de triage por ID' })
  findOne(@Param('id') id: string) {
    return this.triageService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar respuestas de una sesión de triage' })
  update(@Param('id') id: string, @Body() updateTriageDto: UpdateTriageSessionDto) {
    return this.triageService.update(id, updateTriageDto);
  }

  @Post('analyze')
  @ApiOperation({ summary: 'Analizar sesión de triage con IA' })
  @ApiResponse({ status: 200, description: 'Análisis completado' })
  analyze(@Body() analyzeDto: AnalyzeTriageDto) {
    return this.triageService.analyze(analyzeDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Cancelar una sesión de triage' })
  cancel(@Param('id') id: string) {
    return this.triageService.cancel(id);
  }
}
