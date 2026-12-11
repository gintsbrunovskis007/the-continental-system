import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MinLength,
  MaxLength,
  Matches,
  IsDateString,
  IsPhoneNumber,
} from 'class-validator';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/^[a-zA-ZÀ-ž]+(?:[ '-][a-zA-ZÀ-ž]+)*$/)
  @MaxLength(100)
  firstName: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^[a-zA-ZÀ-ž]+(?:[ '-][a-zA-ZÀ-ž]+)*$/)
  @MaxLength(100)
  lastName: string;

  @IsEmail()
  @IsNotEmpty()
  @MaxLength(100)
  email: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @MaxLength(100)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/)
  password: string;

  @IsDateString()
  @IsNotEmpty()
  dateOfBirth: string;

  @IsPhoneNumber()
  @IsNotEmpty()
  phoneNumber: string;
}
