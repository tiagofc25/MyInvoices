import { IsNotEmpty, IsString } from 'class-validator';

export class VerifyActivationTokenDto {
  @IsString()
  @IsNotEmpty()
  token: string;
}

