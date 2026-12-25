export type PatientRegistrationPayload = {
  email: string;
  password: string;
  fullName: string;
  phone: string;
};

export function buildPatientRegistrationPayload(
  values: Pick<
    PatientRegistrationPayload,
    "email" | "password" | "fullName" | "phone"
  >,
): PatientRegistrationPayload {
  return {
    email: values.email.trim().toLowerCase(),
    password: values.password,
    fullName: values.fullName.trim(),
    phone: values.phone.trim(),
  };
}
