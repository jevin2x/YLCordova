export type User = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  contactNumber: string;
  role: "campaigner" | "volunteer";
  birthday: string;
  createdAt: string;
};

export type BootstrapState = {
  user: User;
};
