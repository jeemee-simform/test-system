import { IsEmail, IsNotEmpty, IsString } from "class-validator";

export class UserDTo {
  @IsEmail()
  @IsNotEmpty()
  email: String;

  @IsNotEmpty()
  @IsString()
  name:string
}
