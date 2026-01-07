import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { Profile } from './entities/profile.entity';

@Injectable()
export class ProfileService {
  constructor(
    @InjectRepository(Profile)
    private profileRepository: Repository<Profile>,
  ) {}

  create(createProfileDto: CreateProfileDto) {
    return 'This action adds a new profile';
  }

  findAll() {
    return `This action returns all profile`;
  }

  async findOne(id: number): Promise<Profile> {
    const profile = await this.profileRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!profile) {
      throw new NotFoundException(`Profil avec l'ID ${id} introuvable`);
    }

    return profile;
  }

  async findOneByUserId(userId: number): Promise<Profile> {
    console.log('userId', userId);
    const profile = await this.profileRepository.findOne({
      where: { user_id: userId },
    });

    if (!profile) {
      throw new NotFoundException(`Profil pour l'utilisateur ${userId} introuvable`);
    }

    return profile;
  }

  async update(userId: number, updateProfileDto: UpdateProfileDto): Promise<Profile> {
    const profile = await this.findOneByUserId(userId);

    Object.assign(profile, updateProfileDto);

    return await this.profileRepository.save(profile);
  }

  remove(id: number) {
    return `This action removes a #${id} profile`;
  }
}
