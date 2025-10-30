export type Gender = "male" | "female";

export interface User {
  id: string;
  name: string;
  email: string;
  dob: string;
  gender: Gender;
  profilePicture?: string;
  createdAt: string;
  updatedAt: string;
}
