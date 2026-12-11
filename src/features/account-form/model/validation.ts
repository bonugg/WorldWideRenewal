const idPattern = /^(?=.*[a-zA-Z])(?=.*\d)[a-zA-Z\d]{7,10}$/;
const passwordPattern = /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/;
const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const phonePattern = /^\d{9,12}$/;
const nicknamePattern = /^[a-zA-Z0-9]{1,10}$/;

export function isValidId(value: string) {
  return idPattern.test(value);
}

export function isValidEmail(value: string) {
  return emailPattern.test(value);
}

export function isValidPhone(value: string) {
  return phonePattern.test(value);
}

export function isValidNickname(value: string) {
  return nicknamePattern.test(value);
}

export function isValidPassword(value: string) {
  const specialCharacters = value.match(/[!@#$%^&*]/g) ?? [];
  return passwordPattern.test(value) && specialCharacters.length >= 2;
}
