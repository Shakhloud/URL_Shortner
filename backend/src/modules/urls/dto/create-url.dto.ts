import { IsUrl, IsNotEmpty, IsOptional, IsString, IsDateString, Matches } from 'class-validator';

export class CreateUrlDto {
  @IsUrl({}, { message: 'Please provide a valid URL' })
  @IsNotEmpty()
  originalUrl: string;

  @IsOptional()
  @IsString()
  @Matches(/^[a-zA-Z0-9_-]+$/, {
    message: 'Custom code can only contain letters, numbers, underscores and hyphens',
  })
  customCode?: string;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}
