import { IsString, MinLength, Matches, Length } from 'class-validator';

export class RegisterDto {
  @IsString()
  @MinLength(2)
  fullName: string;

  // Accepts: 0505570405 / +996505570405 / 996505570405
  @IsString()
  @Matches(/^(\+?996|0)\d{9}$/, {
    message: 'Введите корректный номер телефона Кыргызстана',
  })
  phone: string;

  @IsString()
  @MinLength(6, { message: 'Пароль минимум 6 символов' })
  password: string;

  /** OTP code received by SMS/WhatsApp */
  @IsString()
  @Length(4, 4, { message: 'Код должен быть 4 цифры' })
  otpCode: string;
}

export class SendOtpDto {
  @IsString()
  @Matches(/^(\+?996|0)\d{9}$/, {
    message: 'Введите корректный номер телефона Кыргызстана',
  })
  phone: string;
}
