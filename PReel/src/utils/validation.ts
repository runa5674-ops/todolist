// 유효성 검사 에러 타입
export type ValidationErrors = {
  email?: string;
  password?: string;
  confirmPassword?: string;
};

// 이메일 형식 검사
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// 비밀번호 검사 (최소 6자)
export const isValidPassword = (password: string): boolean => {
  return password.length >= 6;
};

// 로그인 폼 유효성 검사
export const validateLoginForm = (
  email: string,
  password: string
): ValidationErrors => {
  const errors: ValidationErrors = {};

  if (!email) {
    errors.email = '이메일을 입력해주세요.';
  } else if (!isValidEmail(email)) {
    errors.email = '올바른 이메일 형식이 아닙니다.';
  }

  if (!password) {
    errors.password = '비밀번호를 입력해주세요.';
  }

  return errors;
};

// 회원가입 폼 유효성 검사
export const validateSignUpForm = (
  email: string,
  password: string,
  confirmPassword: string
): ValidationErrors => {
  const errors: ValidationErrors = {};

  if (!email) {
    errors.email = '이메일을 입력해주세요.';
  } else if (!isValidEmail(email)) {
    errors.email = '올바른 이메일 형식이 아닙니다.';
  }

  if (!password) {
    errors.password = '비밀번호를 입력해주세요.';
  } else if (!isValidPassword(password)) {
    errors.password = '비밀번호는 6자 이상이어야 합니다.';
  }

  if (password !== confirmPassword) {
    errors.confirmPassword = '비밀번호가 일치하지 않습니다.';
  }

  return errors;
};
