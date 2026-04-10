import { Module } from '@nestjs/common';
import { GiatController } from './giat.controller';
import { GiatService } from './giat.service';
import { DeviceValidationService } from './device-validation.service';
import { TutorialService } from './tutorial.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [GiatController],
  providers: [GiatService, DeviceValidationService, TutorialService],
  exports: [GiatService],
})
export class GiatModule {}
