import { registerPatient } from "@/lib/api/auth-api";
import type { Account, ApiEnvelope } from "@/lib/auth/auth-types";
import type { PatientRegistrationPayload } from "@/lib/auth/registration-payload";

export { buildPatientRegistrationPayload } from "@/lib/auth/registration-payload";
export type { PatientRegistrationPayload } from "@/lib/auth/registration-payload";

export const patientRegistrationService = {
  async register(
    payload: PatientRegistrationPayload,
  ): Promise<ApiEnvelope<Account>> {
    return registerPatient(payload);
  },
};
