export type User = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  contactNumber: string;
  role: "campaigner" | "volunteer";
  birthday: string;
  photo: string | null;
  createdAt: number;
};

export type BootstrapState = {
  user: User;
};
