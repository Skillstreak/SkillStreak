import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { PlayersModule } from '../players/players.module';
import { Team } from '../teams/entities/team.entity';
import { VillageController } from './village.controller';
import { VillageService } from './village.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Team]),
    AuthModule,
    PlayersModule,
  ],
  controllers: [VillageController],
  providers: [VillageService],
  exports: [VillageService],
})
export class VillageModule {}
