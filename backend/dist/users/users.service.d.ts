import { User } from './users.entity';
import { Repository } from 'typeorm';
import { SignUpDto } from 'src/auth/dto/signup.dto';
export declare class UsersService {
    private usersRepository;
    constructor(usersRepository: Repository<User>);
    findOne(email: string): Promise<User | undefined>;
    findById(id: number): Promise<User | undefined>;
    create(userDto: SignUpDto): Promise<User>;
}
