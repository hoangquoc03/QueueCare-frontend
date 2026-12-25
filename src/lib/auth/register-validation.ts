export type RegisterFormValues = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
};

export type RegisterFieldErrors = Partial<
  Record<keyof RegisterFormValues, string>
>;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export function validateRegistration(values: RegisterFormValues) {
  const errors: RegisterFieldErrors = {};

  if (!values.fullName.trim()) {
    errors.fullName = "Họ và tên là bắt buộc.";
  } else if (values.fullName.trim().length > 150) {
    errors.fullName = "Họ và tên không được vượt quá 150 ký tự.";
  }

  if (!values.email.trim()) {
    errors.email = "Email là bắt buộc.";
  } else if (!emailPattern.test(values.email.trim())) {
    errors.email = "Email không đúng định dạng.";
  } else if (values.email.trim().length > 254) {
    errors.email = "Email không được vượt quá 254 ký tự.";
  }

  if (values.phone.trim().length > 30) {
    errors.phone = "Số điện thoại không được vượt quá 30 ký tự.";
  }

  if (!values.password) {
    errors.password = "Mật khẩu là bắt buộc.";
  } else if (values.password.length < 10 || values.password.length > 72) {
    errors.password = "Mật khẩu phải từ 10 đến 72 ký tự.";
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "Vui lòng xác nhận mật khẩu.";
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Hai mật khẩu không trùng nhau.";
  }

  if (!values.acceptedTerms) {
    errors.acceptedTerms = "Bạn cần đồng ý điều khoản và chính sách bảo mật.";
  }

  return errors;
}
