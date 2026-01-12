import { Injectable } from '@nestjs/common';
import { User } from './users.entity';
import { Profile } from 'src/profile/entities/profile.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { SignUpDto } from 'src/auth/dto/signup.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Profile)
    private profileRepository: Repository<Profile>,
  ) {}

  async findOne(email: string): Promise<User | undefined> {
    const user = await this.usersRepository.findOne({ where: { email } });
    return user ? user : undefined;
  }

  async findById(id: number): Promise<User | undefined> {
    const user = await this.usersRepository.findOne({ where: { id } });
    return user ?? undefined;
  }

  async findByIdWithProfile(id: number): Promise<User | undefined> {
    const user = await this.usersRepository.findOne({
      where: { id },
      relations: ['profile'],
    });
    return user ?? undefined;
  }

  async create(userDto: SignUpDto): Promise<User> {
    const newUser = this.usersRepository.create(userDto);
    const savedUser = await this.usersRepository.save(newUser);

    // Création d'un profil vide associé à l'utilisateur
    const profile = this.profileRepository.create({
      user_id: savedUser.id,
    });
    await this.profileRepository.save(profile);

    return savedUser;
  }

  async updatePassword(userId: number, hashedPassword: string): Promise<void> {
    await this.usersRepository.update(userId, { password: hashedPassword });
  }

  async createPendingUser(email: string, activationToken: string, tokenExpiry: Date): Promise<User> {
    const newUser = this.usersRepository.create({
      email,
      password: null,
      account_status: 'pending' as 'pending',
      activation_token: activationToken,
      token_expiry: tokenExpiry,
      is_active: false,
    }) as User;
    return await this.usersRepository.save(newUser);
  }

  async findByActivationToken(token: string): Promise<User | undefined> {
    const user = await this.usersRepository.findOne({ 
      where: { activation_token: token } 
    });
    return user ?? undefined;
  }

  async activateUser(userId: number, hashedPassword: string): Promise<void> {
    await this.usersRepository.update(userId, {
      password: hashedPassword,
      account_status: 'active' as 'active',
      is_active: true,
      activation_token: null as any,
      token_expiry: null as any,
    });
  }

  async createProfileForUser(userId: number): Promise<Profile> {
    const profile = this.profileRepository.create({
      user_id: userId,
    });
    return await this.profileRepository.save(profile);
  }
}
