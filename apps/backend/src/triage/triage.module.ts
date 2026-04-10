import { Module } from '@nestjs/common';
import { TriageController } from './triage.controller';
import { TriageService } from './triage.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AiAnalysisService } from './ai-analysis.service';
import { RiskClassificationService } from './risk-classification.service';

@Module({
  imports: [PrismaModule],
  controllers: [TriageController],
  providers: [TriageService, AiAnalysisService, RiskClassificationService],
  exports: [TriageService],
})
export class TriageModule {}
