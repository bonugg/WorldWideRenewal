"use client";

import Image from "next/image";
import { FormEvent, useState } from "react";
import { countries } from "@/lib/countries";
import styles from "./AccountPanel.module.css";

const rememberedIdStorageKey = "worldwide-renewal:remembered-id";
const countryOptions = countries.map((country) => country.code);

const idPattern = /^(?=.*[a-zA-Z])(?=.*\d)[a-zA-Z\d]{7,10}$/;
const passwordPattern = /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/;
const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const phonePattern = /^\d{9,12}$/;
const nicknamePattern = /^[a-zA-Z0-9]{1,10}$/;

function readRememberedId() {
  if (typeof window === "undefined") return "";

  try {
    return window.localStorage.getItem(rememberedIdStorageKey) ?? "";
  } catch {
    return "";
  }
}

function rememberId(id: string) {
  try {
    window.localStorage.setItem(rememberedIdStorageKey, id);
    return true;
  } catch {
    return false;
  }
}

function forgetRememberedId() {
  try {
    window.localStorage.removeItem(rememberedIdStorageKey);
    return true;
  } catch {
    return false;
  }
}

function PersonIcon() {
  return (
    <svg className={styles.fieldIcon} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0-6a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm0 7c-4.42 0-8 2.24-8 5v2h16v-2c0-2.76-3.58-5-8-5Zm-5.79 5c.62-1.2 2.8-3 5.79-3s5.17 1.8 5.79 3H6.21Z" />
    </svg>
  );
}

function KeyIcon() {
  return (
    <svg className={styles.fieldIcon} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M7.5 14a5.5 5.5 0 1 1 4.87-3H22v3h-2v2h-3v2h-3v-3.32A5.5 5.5 0 0 1 7.5 14Zm0-9a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm0 2.25a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5Z" />
    </svg>
  );
}

function InputLabel({ htmlFor, children }: { htmlFor: string; children: string }) {
  return (
    <label className={styles.srOnly} htmlFor={htmlFor}>
      {children}
    </label>
  );
}

export default function AccountPanel({ view }: { view: "login" | "signup" }) {
  const [loginId, setLoginId] = useState(readRememberedId);
  const [loginPassword, setLoginPassword] = useState("");
  const [rememberAccount, setRememberAccount] = useState(() => Boolean(readRememberedId()));
  const [signupId, setSignupId] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupNickname, setSignupNickname] = useState("");
  const [signupCountry, setSignupCountry] = useState("");
  const [signupPhone, setSignupPhone] = useState("");
  const [feedback, setFeedback] = useState("");

  const isSignupIdValid = idPattern.test(signupId);
  const specialCharacterCount = (signupPassword.match(/[!@#$%^&*]/g) || []).length;
  const isSignupPasswordValid = passwordPattern.test(signupPassword) && specialCharacterCount >= 2;
  const isSignupEmailValid = emailPattern.test(signupEmail);
  const isSignupNicknameValid = nicknamePattern.test(signupNickname);
  const isSignupPhoneValid = phonePattern.test(signupPhone);

  const clearFeedback = () => setFeedback("");

  const handleLoginSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback("로그인 기능은 API 연결 후 활성화됩니다.");
  };

  const handleSignupSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback("회원가입 기능은 API 연결 후 활성화됩니다.");
  };

  const handleRememberAccountChange = (checked: boolean) => {
    setRememberAccount(checked);
    if (!checked) {
      forgetRememberedId();
      setFeedback("기억한 ID를 이 기기에서 삭제했습니다.");
      return;
    }

    if (!loginId.trim()) {
      setFeedback("ID를 입력한 뒤 선택해주세요. 비밀번호는 저장하지 않습니다.");
      return;
    }

    if (rememberId(loginId)) {
      setFeedback("ID만 이 기기에 기억합니다. 비밀번호는 저장하지 않습니다.");
    } else {
      setFeedback("이 브라우저에서는 ID를 기억할 수 없습니다.");
    }
  };

  if (view === "login") {
    return (
      <section className={`${styles.panel} ${styles.loginPanel}`} aria-label="로그인 패널">
        <div className={`${styles.surface} ${styles.loginSurface}`}>
          <div className={styles.brandRow}>
            <Image
              src="/images/login.png"
              alt="LOGIN"
              width={201}
              height={35}
              className={styles.loginBrand}
              unoptimized
            />
          </div>

          <form className={styles.loginForm} onSubmit={handleLoginSubmit} autoComplete="off">
            <div className={`${styles.loginFieldRow} ${styles.firstLoginField}`}>
              <InputLabel htmlFor="account-login-id">ID</InputLabel>
              <input
                id="account-login-id"
                name="loginId"
                className={`${styles.input} ${styles.loginInput}`}
                placeholder="Please enter your ID"
                type="text"
                value={loginId}
                onChange={(event) => {
                  const nextId = event.target.value;
                  setLoginId(nextId);
                  if (rememberAccount) {
                    const persisted = nextId ? rememberId(nextId) : forgetRememberedId();
                    if (nextId && !persisted) {
                      setFeedback("이 브라우저에서는 ID를 기억할 수 없습니다.");
                    } else {
                      clearFeedback();
                    }
                  } else {
                    clearFeedback();
                  }
                }}
                autoComplete="off"
                spellCheck={false}
              />
              <PersonIcon />
            </div>

            <div className={styles.loginFieldRow}>
              <InputLabel htmlFor="account-login-password">PASSWORD</InputLabel>
              <input
                id="account-login-password"
                name="loginPassword"
                className={`${styles.input} ${styles.loginInput}`}
                placeholder="Please enter your PASSWORD"
                type="password"
                value={loginPassword}
                onChange={(event) => {
                  setLoginPassword(event.target.value);
                  clearFeedback();
                }}
                autoComplete="off"
                spellCheck={false}
              />
              <KeyIcon />
            </div>

            <div className={styles.rememberRow}>
              <input
                id="account-remember"
                className={styles.rememberCheckbox}
                type="checkbox"
                checked={rememberAccount}
                onChange={(event) => handleRememberAccountChange(event.target.checked)}
              />
              <label htmlFor="account-remember">
                Remember Account <span className={styles.savedLabel}>(ID만 기억)</span>
              </label>
            </div>

            <div className={styles.loginSubmitRow}>
              <button
                className={`${styles.primaryButton} ${styles.loginButton}`}
                type="submit"
                disabled
                title="API 연결 후 사용할 수 있습니다."
              >
                LOGIN
              </button>
            </div>

            <div className={styles.divider} aria-hidden="true">
              <span />
              <span className={styles.dividerText}>OR</span>
              <span />
            </div>

            <div className={styles.oauthRow}>
              <button
                className={styles.oauthButton}
                type="button"
                disabled
                title="Google 로그인은 API 연결 후 사용할 수 있습니다."
                aria-label="Google 로그인 (API 연결 필요)"
              >
                <span className={styles.oauthImageBox}>
                  <Image
                    src="/images/google_icon.png"
                    alt=""
                    width={50}
                    height={50}
                    className={styles.googleIcon}
                    unoptimized
                  />
                </span>
                <span className={styles.oauthText}>Sign in with Google</span>
                <span className={styles.oauthBlank} aria-hidden="true" />
              </button>
            </div>

            <p className={styles.apiNote}>로그인·Google 로그인은 API 연결 후 활성화됩니다.</p>
            <p className={styles.localNotice}>입력값은 전송하지 않으며, 선택한 경우에만 ID를 이 기기에 기억합니다.</p>
            {feedback && (
              <p className={styles.feedback} role="status" aria-live="polite">
                {feedback}
              </p>
            )}
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className={`${styles.panel} ${styles.signupPanel}`} aria-label="회원가입 패널">
      <div className={`${styles.surface} ${styles.signupSurface}`}>
        <div className={styles.brandRow}>
          <Image
            src="/images/signup.png"
            alt="SIGN UP"
            width={276}
            height={33}
            className={styles.signupBrand}
            unoptimized
          />
        </div>

        <form className={styles.signupForm} onSubmit={handleSignupSubmit} autoComplete="off">
          <div className={styles.signupField}>
            <div className={styles.inputActionGroup}>
              <InputLabel htmlFor="account-signup-id">ID</InputLabel>
              <input
                id="account-signup-id"
                name="signupId"
                className={`${styles.input} ${styles.splitInput} ${signupId && !isSignupIdValid ? styles.invalidInput : ""}`}
                placeholder="Please enter your ID"
                type="text"
                value={signupId}
                onChange={(event) => {
                  setSignupId(event.target.value);
                  clearFeedback();
                }}
                maxLength={10}
                autoComplete="off"
                spellCheck={false}
              />
              <button
                className={styles.checkButton}
                type="button"
                disabled
                title="아이디 중복 확인은 API 연결 후 사용할 수 있습니다."
              >
                Check
              </button>
            </div>
            <p className={`${styles.helperText} ${signupId && !isSignupIdValid ? styles.helperError : ""}`}>
              7 to 10 characters consisting of English letters and numbers
            </p>
          </div>

          <div className={styles.signupField}>
            <InputLabel htmlFor="account-signup-password">PASSWORD</InputLabel>
            <input
              id="account-signup-password"
              name="signupPassword"
              className={`${styles.input} ${signupPassword && !isSignupPasswordValid ? styles.invalidInput : ""}`}
              placeholder="Please enter your PASSWORD"
              type="password"
              value={signupPassword}
              onChange={(event) => {
                setSignupPassword(event.target.value);
                clearFeedback();
              }}
              autoComplete="off"
              spellCheck={false}
            />
            <p className={`${styles.helperText} ${signupPassword && !isSignupPasswordValid ? styles.helperError : ""}`}>
              {signupPassword && isSignupPasswordValid
                ? "Available PASSWORD"
                : "At least 8 characters consisting of English and numbers, including 2 special characters"}
            </p>
          </div>

          <div className={styles.signupField}>
            <InputLabel htmlFor="account-signup-email">EMAIL</InputLabel>
            <input
              id="account-signup-email"
              name="signupEmail"
              className={`${styles.input} ${signupEmail && !isSignupEmailValid ? styles.invalidInput : ""}`}
              placeholder="Please enter your EMAIL"
              type="text"
              inputMode="email"
              value={signupEmail}
              onChange={(event) => {
                setSignupEmail(event.target.value);
                clearFeedback();
              }}
              autoComplete="off"
              spellCheck={false}
            />
          </div>

          <div className={styles.signupField}>
            <div className={styles.inputActionGroup}>
              <InputLabel htmlFor="account-signup-nickname">NICKNAME</InputLabel>
              <input
                id="account-signup-nickname"
                name="signupNickname"
                className={`${styles.input} ${styles.splitInput} ${signupNickname && !isSignupNicknameValid ? styles.invalidInput : ""}`}
                placeholder="Please enter your NICKNAME"
                type="text"
                value={signupNickname}
                onChange={(event) => {
                  setSignupNickname(event.target.value);
                  clearFeedback();
                }}
                maxLength={10}
                autoComplete="off"
                spellCheck={false}
              />
              <button
                className={styles.checkButton}
                type="button"
                disabled
                title="닉네임 중복 확인은 API 연결 후 사용할 수 있습니다."
              >
                Check
              </button>
            </div>
            <p className={`${styles.helperText} ${signupNickname && !isSignupNicknameValid ? styles.helperError : ""}`}>
              Consists of 10 characters or less, with or without English or numbers
            </p>
          </div>

          <div className={styles.signupField}>
            <InputLabel htmlFor="account-signup-country">COUNTRY</InputLabel>
            <select
              id="account-signup-country"
              name="signupCountry"
              className={styles.countrySelect}
              value={signupCountry}
              onChange={(event) => {
                setSignupCountry(event.target.value);
                clearFeedback();
              }}
            >
              <option value="" disabled>
                Please select a COUNTRY
              </option>
              {countryOptions.map((country) => (
                <option key={country} value={country}>
                  {country}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.signupField}>
            <InputLabel htmlFor="account-signup-phone">PHONE</InputLabel>
            <input
              id="account-signup-phone"
              name="signupPhone"
              className={`${styles.input} ${signupPhone && !isSignupPhoneValid ? styles.invalidInput : ""}`}
              placeholder="Please enter your PHONE"
              type="text"
              inputMode="numeric"
              value={signupPhone}
              onChange={(event) => {
                setSignupPhone(event.target.value);
                clearFeedback();
              }}
              maxLength={12}
              autoComplete="off"
              spellCheck={false}
            />
          </div>

          <div className={styles.signupSubmitRow}>
            <button
              className={`${styles.primaryButton} ${styles.signupButton}`}
              type="submit"
              disabled
              title="회원가입은 API 연결 후 사용할 수 있습니다."
            >
              SignUp
            </button>
          </div>

          <p className={styles.apiNote}>중복 확인·회원가입은 API 연결 후 활성화됩니다.</p>
          <p className={styles.localNotice}>입력값은 이 화면에서만 확인되며 전송하거나 저장하지 않습니다.</p>
          {feedback && (
            <p className={styles.feedback} role="status" aria-live="polite">
              {feedback}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
