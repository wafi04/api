// Interface untuk response database
interface UserResponse {
  id: string;
  username: string;
  role : string
  name: string;
  email: string;
  createdAt?: Date;
}

interface UserWithPassword {
  id: number;
  username: string;
  password: string;
  name: string;
  email: string;
}
