export type Gender = "male" | "female";

export interface User {
  id: string;
  name: string;
  email: string;
  dob: string;
  gender: Gender;
  profilePicture?: string; // Base64 encoded image or URL
  createdAt: string;
  updatedAt: string;
}
