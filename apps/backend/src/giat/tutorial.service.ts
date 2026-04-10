import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CompleteTutorialDto } from './dto/giat.dto';

@Injectable()
export class TutorialService {
  constructor(private prisma: PrismaService) {}

  async getTutorials() {
    return this.prisma.gIATTutorial.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
    });
  }

  async getTutorialProgress(patientId: string) {
    const tutorials = await this.getTutorials();
    const progress = await this.prisma.gIATTutorialProgress.findMany({
      where: { patientId },
    });

    return tutorials.map((tutorial) => {
      const p = progress.find((pr) => pr.tutorialCode === tutorial.code);
      return {
        ...tutorial,
        progress: p || {
          started: false,
          completed: false,
          videoWatched: false,
          videoProgress: 0,
          quizPassed: false,
          quizScore: null,
        },
      };
    });
  }

  async startTutorial(patientId: string, tutorialCode: string) {
    const tutorial = await this.prisma.gIATTutorial.findUnique({
      where: { code: tutorialCode },
    });

    if (!tutorial) {
      throw new NotFoundException('Tutorial no encontrado');
    }

    return this.prisma.gIATTutorialProgress.upsert({
      where: {
        patientId_tutorialCode: {
          patientId,
          tutorialCode,
        },
      },
      update: {
        started: true,
        startedAt: new Date(),
      },
      create: {
        patientId,
        tutorialCode,
        started: true,
        startedAt: new Date(),
      },
    });
  }

  async updateVideoProgress(patientId: string, tutorialCode: string, progress: number) {
    return this.prisma.gIATTutorialProgress.update({
      where: {
        patientId_tutorialCode: {
          patientId,
          tutorialCode,
        },
      },
      data: {
        videoProgress: progress,
        videoWatched: progress >= 90,
      },
    });
  }

  async completeTutorial(dto: CompleteTutorialDto, certificationId: string) {
    const tutorial = await this.prisma.gIATTutorial.findUnique({
      where: { code: dto.tutorialCode },
    });

    if (!tutorial) {
      throw new NotFoundException('Tutorial no encontrado');
    }

    // Verificar si tiene quiz y si pasó
    let quizPassed = true;
    if (tutorial.hasQuiz) {
      quizPassed = (dto.quizScore || 0) >= tutorial.passingScore;
    }

    // Actualizar progreso
    const progress = await this.prisma.gIATTutorialProgress.upsert({
      where: {
        patientId_tutorialCode: {
          patientId: dto.patientId,
          tutorialCode: dto.tutorialCode,
        },
      },
      update: {
        completed: quizPassed,
        completedAt: quizPassed ? new Date() : null,
        videoWatched: true,
        videoProgress: 100,
        quizAttempts: { increment: 1 },
        quizPassed,
        quizScore: dto.quizScore,
        quizAnswers: dto.quizAnswers,
      },
      create: {
        patientId: dto.patientId,
        tutorialCode: dto.tutorialCode,
        started: true,
        startedAt: new Date(),
        completed: quizPassed,
        completedAt: quizPassed ? new Date() : null,
        videoWatched: true,
        videoProgress: 100,
        quizAttempts: 1,
        quizPassed,
        quizScore: dto.quizScore,
        quizAnswers: dto.quizAnswers,
      },
    });

    // Verificar si completó todos los tutoriales
    const allTutorials = await this.getTutorials();
    const allProgress = await this.prisma.gIATTutorialProgress.findMany({
      where: { patientId: dto.patientId },
    });

    const allCompleted = allTutorials.every((t) =>
      allProgress.some((p) => p.tutorialCode === t.code && p.completed)
    );

    // Actualizar certificación si completó todos
    if (allCompleted) {
      const totalScore = allProgress.reduce((sum, p) => sum + (p.quizScore || 0), 0);
      const avgScore = Math.round(totalScore / allProgress.length);

      await this.prisma.gIATCertification.update({
        where: { id: certificationId },
        data: {
          tutorialCompleted: true,
          tutorialCompletedAt: new Date(),
          tutorialScore: avgScore,
        },
      });
    }

    return {
      progress,
      quizPassed,
      allCompleted,
      message: quizPassed
        ? 'Tutorial completado exitosamente'
        : `No alcanzó el puntaje mínimo (${tutorial.passingScore}%). Intente de nuevo.`,
    };
  }

  async seedTutorials() {
    const tutorials = [
      {
        code: 'INTRO',
        title: 'Introducción a Medicare IA',
        description: 'Conoce qué es Medicare IA y sus beneficios',
        duration: 120,
        order: 1,
        module: 'ONBOARDING',
        hasQuiz: false,
      },
      {
        code: 'CAMERA',
        title: 'Uso de la Cámara',
        description: 'Aprende a posicionar tu rostro y usar la verificación facial',
        duration: 180,
        order: 2,
        module: 'ONBOARDING',
        hasQuiz: true,
        quizQuestions: [
          {
            question: '¿Cuál es la posición correcta para la verificación facial?',
            options: ['De perfil', 'De frente, mirando a la cámara', 'Con gafas de sol', 'En la oscuridad'],
            correctAnswer: 1,
          },
          {
            question: '¿Qué tipo de iluminación es mejor?',
            options: ['Luz directa del sol', 'Oscuridad total', 'Luz frontal uniforme', 'Contraluz'],
            correctAnswer: 2,
          },
        ],
        passingScore: 80,
      },
      {
        code: 'SCANFACE',
        title: 'Scanface - Signos Vitales',
        description: 'Aprende a medir tus signos vitales con la cámara',
        duration: 180,
        order: 3,
        module: 'ONBOARDING',
        hasQuiz: true,
        quizQuestions: [
          {
            question: '¿Cuánto tiempo debes permanecer quieto durante el escaneo?',
            options: ['5 segundos', '15 segundos', '30 segundos', '1 minuto'],
            correctAnswer: 2,
          },
          {
            question: '¿Qué parámetros puede medir el Scanface?',
            options: ['Solo presión arterial', 'Solo frecuencia cardíaca', 'Múltiples signos vitales', 'Ninguno'],
            correctAnswer: 2,
          },
        ],
        passingScore: 80,
      },
      {
        code: 'TELEHEALTH',
        title: 'Videoconsulta',
        description: 'Aprende a usar la videoconsulta con tu médico',
        duration: 240,
        order: 4,
        module: 'TELEHEALTH',
        hasQuiz: true,
        quizQuestions: [
          {
            question: '¿Qué necesitas para una videoconsulta?',
            options: ['Solo internet', 'Cámara, micrófono e internet', 'Solo teléfono', 'Nada especial'],
            correctAnswer: 1,
          },
          {
            question: '¿Qué hacer si la conexión falla durante la consulta?',
            options: ['Esperar indefinidamente', 'Cerrar la aplicación', 'Intentar reconectar y contactar soporte', 'Nada'],
            correctAnswer: 2,
          },
        ],
        passingScore: 80,
      },
      {
        code: 'TRIAGE',
        title: 'Triage IA',
        description: 'Aprende a usar el sistema de triage inteligente',
        duration: 120,
        order: 5,
        module: 'ONBOARDING',
        hasQuiz: false,
      },
    ];

    for (const tutorial of tutorials) {
      await this.prisma.gIATTutorial.upsert({
        where: { code: tutorial.code },
        update: tutorial,
        create: tutorial,
      });
    }

    return { message: 'Tutoriales creados/actualizados', count: tutorials.length };
  }
}
