import { IsUrl, IsNotEmpty, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class CreateLinkDto {
  @IsUrl({}, { message: 'Please provide a valid URL' })
  @IsNotEmpty({ message: 'URL is required' })
  longUrl: string;

  @IsOptional()
  @IsString()
  @MinLength(6, { message: 'Short code must be at least 6 characters long' })
  @MaxLength(8, { message: 'Short code must not exceed 8 characters' })
  @Matches(/^[a-zA-Z0-9]+$/, {
    message: 'Short code can only contain letters and numbers',
  })
  shortCode?: string;

  @IsOptional()
  @IsString()
  @MinLength(3, { message: 'Custom alias must be at least 3 characters long' })
  @MaxLength(50, { message: 'Custom alias must not exceed 50 characters' })
  @Matches(/^[a-zA-Z0-9_-]+$/, {
    message: 'Custom alias can only contain letters, numbers, underscores and hyphens',
  })
  customAlias?: string;
}
