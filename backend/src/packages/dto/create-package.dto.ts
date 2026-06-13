import { IsString, IsOptional, MinLength } from 'class-validator';

export class CreatePackageDto {
  @IsString()
  @MinLength(1)
  trackCode: string;

  @IsOptional()
  @IsString()
  itemName?: string;
}
