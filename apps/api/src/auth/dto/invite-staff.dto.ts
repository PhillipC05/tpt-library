import { IsEmail, IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { RoleName } from '@prisma/client';

export class InviteStaffDto {
  @ApiProperty({ example: 'newstaff@library.local' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'Jane Smith' })
  @IsString()
  @IsNotEmpty()
  displayName!: string;

  @ApiProperty({ enum: ['PATRON', 'LIBRARIAN', 'ADMINISTRATOR', 'SYSTEM'], example: 'LIBRARIAN' })
  @IsString()
  @IsNotEmpty()
  role!: RoleName;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  libraryId?: string;
}
