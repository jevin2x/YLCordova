export type User = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  contactNumber: string;
  role: "campaigner" | "volunteer";
  birthday: string;
  photo: string | null;
  createdAt: string;
};

export type BootstrapState = {
  user: User;
};
