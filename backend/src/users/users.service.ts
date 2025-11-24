
import { Injectable } from '@nestjs/common';
import { User } from './users.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { SignUpDto } from '../auth/dto/signup.sto';


@Injectable()
export class UsersService {

    constructor(
        @InjectRepository(User)
        private usersRepository: Repository<User>,
    ) {}


  async findOne(email: string): Promise<User | undefined> {
    const user = await this.usersRepository.findOne({ where: { email } });
    return user ? user : undefined;
  }

  async create(userDto: SignUpDto): Promise<User> {

    const newUser = this.usersRepository.create(userDto);
    return this.usersRepository.save(newUser);
  }

}
