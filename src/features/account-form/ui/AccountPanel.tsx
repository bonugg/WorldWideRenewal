"use client";

import { Button } from "@astryxdesign/core/Button";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { TextInput } from "@astryxdesign/core/TextInput";
import { map, pipe, toArray } from "@fxts/core";
import Image from "next/image";
import { useState, type FormEvent } from "react";

import { countries } from "@/entities/country";
import { OptionSelect } from "@/shared/ui/option-select";
import { forgetRememberedId, readRememberedId, rememberId } from "../model/remembered-id";
import { isValidEmail, isValidId, isValidNickname, isValidPassword, isValidPhone } from "../model/validation";

type AccountPanelProps = {
  view: "login" | "signup";
};

const countryOptions = pipe(
  countries,
  map((country) => {
    return { value: country.code, label: country.code };
  }),
  toArray,
);

const panelClasses =
  "absolute inset-y-0 left-0 flex h-full min-h-full w-full max-w-[31.25rem] items-start justify-center overflow-y-auto overscroll-contain bg-card/50 py-[clamp(1.125rem,4vh,2.625rem)] short-screen:py-5 text-white animate-account-panel motion-reduce:animate-none";
const brandRowClasses = "flex w-full items-center justify-center leading-[0]";
const loginBrandClasses =
  "block h-[2.1875rem] w-[45%] min-w-[8.125rem] max-w-[15.625rem] object-fill mb-[4.375rem] short-screen:mb-8";
const signupBrandClasses =
  "block h-[2.1875rem] w-1/2 min-w-[10.625rem] max-w-[20.625rem] object-fill mb-10 short-screen:mb-6";
const loginFieldRowClasses =
  "mx-auto flex w-full items-center justify-center px-1 pb-[1.5625rem] form-wide:w-[90%] form-wide:px-2.5";
const rememberRowClasses =
  "mx-auto flex min-h-9 w-full items-center pl-2.5 form-wide:w-[90%] form-wide:pl-[1.875rem]";
const loginSubmitRowClasses =
  "mx-auto mt-[0.3125rem] flex min-h-[3.75rem] w-[98%] items-center justify-center px-1 form-wide:px-[2.0625rem]";
const dividerClasses = "mx-auto mt-[1.875rem] flex h-px w-[82%] items-center justify-center bg-white/50";
const dividerTextClasses =
  "flex h-full w-[16%] items-center justify-center bg-surface text-[0.8125rem] text-[rgb(255_255_255_/_0.5)]";
const oauthRowClasses =
  "mt-[1.875rem] flex min-h-[3.75rem] w-full items-center justify-center px-1 form-wide:px-[2.0625rem]";
const noteClasses =
  "mx-auto mt-3 w-full text-center text-[0.6875rem] leading-[1.5] form-wide:w-[90%]";
const apiNoteClasses = `${noteClasses} text-[rgb(255_255_255_/_0.72)]`;
const localNoticeClasses = `${noteClasses} text-[rgb(255_255_255_/_0.48)]`;
const feedbackClasses = `${noteClasses} text-[#ffb3b3]`;
const signupFieldClasses =
  "relative mx-auto w-full px-1 pb-[2.625rem] form-wide:w-[90%] form-wide:px-2.5 short-screen:pb-[2.25rem]";
const inputActionGroupClasses = "flex w-full items-start gap-2";
const actionInputClasses = "min-w-0 flex-[1_1_auto]";
const signupSubmitRowClasses =
  "mx-auto flex min-h-[3.75rem] w-full items-center justify-center px-1 form-wide:px-8";

function PersonIcon() {
  return (
    <svg className="block size-5" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">
      <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0-6a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm0 7c-4.42 0-8 2.24-8 5v2h16v-2c0-2.76-3.58-5-8-5Zm-5.79 5c.62-1.2 2.8-3 5.79-3s5.17 1.8 5.79 3H6.21Z" />
    </svg>
  );
}

function KeyIcon() {
  return (
    <svg className="block size-5" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">
      <path d="M7.5 14a5.5 5.5 0 1 1 4.87-3H22v3h-2v2h-3v2h-3v-3.32A5.5 5.5 0 0 1 7.5 14Zm0-9a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm0 2.25a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5Z" />
    </svg>
  );
}

export function AccountPanel({ view }: AccountPanelProps) {
  const [loginId, setLoginId] = useState(readRememberedId);
  const [loginPassword, setLoginPassword] = useState("");
  const [rememberAccount, setRememberAccount] = useState(Boolean(loginId));

  const [signupId, setSignupId] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupNickname, setSignupNickname] = useState("");
  const [signupCountry, setSignupCountry] = useState("");
  const [signupPhone, setSignupPhone] = useState("");

  const [feedback, setFeedback] = useState("");

  const isSignupIdValid = isValidId(signupId);
  const isSignupPasswordValid = isValidPassword(signupPassword);
  const isSignupEmailValid = isValidEmail(signupEmail);
  const isSignupNicknameValid = isValidNickname(signupNickname);
  const isSignupPhoneValid = isValidPhone(signupPhone);

  const clearFeedback = () => {
    setFeedback("");
  };

  const handleLoginSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback("로그인 기능은 API 연결 후 활성화됩니다.");
  };

  const handleSignupSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback("회원가입 기능은 API 연결 후 활성화됩니다.");
  };

  const handleLoginIdChange = (nextId: string) => {
    setLoginId(nextId);

    if (!rememberAccount) {
      clearFeedback();
      return;
    }

    if (!nextId) {
      forgetRememberedId();
      clearFeedback();
      return;
    }

    if (!rememberId(nextId)) {
      setFeedback("이 브라우저에서는 ID를 기억할 수 없습니다.");
      return;
    }

    clearFeedback();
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

    if (!rememberId(loginId)) {
      setFeedback("이 브라우저에서는 ID를 기억할 수 없습니다.");
      return;
    }

    setFeedback("ID만 이 기기에 기억합니다. 비밀번호는 저장하지 않습니다.");
  };

  if (view === "login") {
    return (
      <section className={panelClasses} aria-label="로그인 패널">
        <div className="my-auto w-3/4">
          <div className={brandRowClasses}>
            <Image
              src="/images/login.png"
              alt="LOGIN"
              width={201}
              height={35}
              className={loginBrandClasses}
              unoptimized
            />
          </div>

          <form className="w-full" onSubmit={handleLoginSubmit} autoComplete="off">
            <div className={loginFieldRowClasses}>
              <TextInput
                id="account-login-id"
                label="ID"
                isLabelHidden
                value={loginId}
                onChange={handleLoginIdChange}
                placeholder="Please enter your ID"
                type="text"
                startIcon={<PersonIcon />}
                htmlName="loginId"
                autoComplete="off"
                autoCapitalize="none"
                hasAutoCorrect={false}
                hasSpellCheck={false}
                containerClassName="w-full"
              />
            </div>

            <div className={loginFieldRowClasses}>
              <TextInput
                id="account-login-password"
                label="PASSWORD"
                isLabelHidden
                value={loginPassword}
                onChange={(value) => {
                  setLoginPassword(value);
                  clearFeedback();
                }}
                placeholder="Please enter your PASSWORD"
                type="password"
                startIcon={<KeyIcon />}
                htmlName="loginPassword"
                autoComplete="off"
                hasAutoCorrect={false}
                hasSpellCheck={false}
                containerClassName="w-full"
              />
            </div>

            <div className={rememberRowClasses}>
              <CheckboxInput
                className="w-full"
                label="Remember Account (ID만 기억)"
                value={rememberAccount}
                onChange={handleRememberAccountChange}
                htmlName="rememberAccount"
              />
            </div>

            <div className={loginSubmitRowClasses}>
              <Button
                label="LOGIN"
                type="submit"
                variant="primary"
                size="lg"
                width="100%"
                isDisabled
                tooltip="API 연결 후 사용할 수 있습니다."
              />
            </div>

            <div className={dividerClasses} aria-hidden="true">
              <span />
              <span className={dividerTextClasses}>OR</span>
              <span />
            </div>

            <div className={oauthRowClasses}>
              <Button
                label="Sign in with Google"
                type="button"
                variant="secondary"
                size="lg"
                width="100%"
                isDisabled
                tooltip="Google 로그인은 API 연결 후 사용할 수 있습니다."
                icon={
                  <Image
                    src="/images/google_icon.png"
                    alt=""
                    width={50}
                    height={50}
                    className="block size-6 object-contain"
                    unoptimized
                  />
                }
              />
            </div>

            <p className={apiNoteClasses}>로그인·Google 로그인은 API 연결 후 활성화됩니다.</p>
            <p className={localNoticeClasses}>입력값은 전송하지 않으며, 선택한 경우에만 ID를 이 기기에 기억합니다.</p>
            {feedback ? (
              <p className={feedbackClasses} role="status" aria-live="polite">
                {feedback}
              </p>
            ) : null}
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className={panelClasses} aria-label="회원가입 패널">
      <div className="my-auto w-[90%]">
        <div className={brandRowClasses}>
          <Image
            src="/images/signup.png"
            alt="SIGN UP"
            width={276}
            height={33}
            className={signupBrandClasses}
            unoptimized
          />
        </div>

        <form className="w-full" onSubmit={handleSignupSubmit} autoComplete="off">
          <div className={signupFieldClasses}>
            <div className={inputActionGroupClasses}>
              <TextInput
                id="account-signup-id"
                label="ID"
                isLabelHidden
                value={signupId}
                onChange={(value) => {
                  setSignupId(value.slice(0, 10));
                  clearFeedback();
                }}
                placeholder="Please enter your ID"
                type="text"
                htmlName="signupId"
                autoComplete="off"
                autoCapitalize="none"
                hasAutoCorrect={false}
                hasSpellCheck={false}
                status={signupId && !isSignupIdValid ? { type: "error" } : undefined}
                description="7 to 10 characters consisting of English letters and numbers"
                containerClassName={`w-full ${actionInputClasses}`}
              />
              <Button
                label="Check"
                type="button"
                variant="secondary"
                size="lg"
                width="30%"
                isDisabled
                tooltip="아이디 중복 확인은 API 연결 후 사용할 수 있습니다."
              />
            </div>
          </div>

          <div className={signupFieldClasses}>
            <TextInput
              id="account-signup-password"
              label="PASSWORD"
              isLabelHidden
              value={signupPassword}
              onChange={(value) => {
                setSignupPassword(value);
                clearFeedback();
              }}
              placeholder="Please enter your PASSWORD"
              type="password"
              htmlName="signupPassword"
              autoComplete="off"
              hasAutoCorrect={false}
              hasSpellCheck={false}
              status={signupPassword && !isSignupPasswordValid ? { type: "error" } : undefined}
              description={
                signupPassword && isSignupPasswordValid
                  ? "Available PASSWORD"
                  : "At least 8 characters consisting of English and numbers, including 2 special characters"
              }
              containerClassName="w-full"
            />
          </div>

          <div className={signupFieldClasses}>
            <TextInput
              id="account-signup-email"
              label="EMAIL"
              isLabelHidden
              value={signupEmail}
              onChange={(value) => {
                setSignupEmail(value);
                clearFeedback();
              }}
              placeholder="Please enter your EMAIL"
              type="email"
              inputMode="email"
              htmlName="signupEmail"
              autoComplete="off"
              autoCapitalize="none"
              hasAutoCorrect={false}
              hasSpellCheck={false}
              status={signupEmail && !isSignupEmailValid ? { type: "error" } : undefined}
              containerClassName="w-full"
            />
          </div>

          <div className={signupFieldClasses}>
            <div className={inputActionGroupClasses}>
              <TextInput
                id="account-signup-nickname"
                label="NICKNAME"
                isLabelHidden
                value={signupNickname}
                onChange={(value) => {
                  setSignupNickname(value.slice(0, 10));
                  clearFeedback();
                }}
                placeholder="Please enter your NICKNAME"
                type="text"
                htmlName="signupNickname"
                autoComplete="off"
                autoCapitalize="none"
                hasAutoCorrect={false}
                hasSpellCheck={false}
                status={signupNickname && !isSignupNicknameValid ? { type: "error" } : undefined}
                description="Consists of 10 characters or less, with or without English or numbers"
                containerClassName={`w-full ${actionInputClasses}`}
              />
              <Button
                label="Check"
                type="button"
                variant="secondary"
                size="lg"
                width="30%"
                isDisabled
                tooltip="닉네임 중복 확인은 API 연결 후 사용할 수 있습니다."
              />
            </div>
          </div>

          <div className={signupFieldClasses}>
            <div className="w-full">
              <OptionSelect
                label="COUNTRY"
                htmlName="signupCountry"
                isLabelHidden
                value={signupCountry}
                onChange={(value) => {
                  setSignupCountry(value);
                  clearFeedback();
                }}
                options={countryOptions}
                placeholder="Please select a COUNTRY"
              />
            </div>
          </div>

          <div className={signupFieldClasses}>
            <TextInput
              id="account-signup-phone"
              label="PHONE"
              isLabelHidden
              value={signupPhone}
              onChange={(value) => {
                setSignupPhone(value.slice(0, 12));
                clearFeedback();
              }}
              placeholder="Please enter your PHONE"
              type="text"
              inputMode="numeric"
              htmlName="signupPhone"
              autoComplete="off"
              autoCapitalize="none"
              hasAutoCorrect={false}
              hasSpellCheck={false}
              status={signupPhone && !isSignupPhoneValid ? { type: "error" } : undefined}
              containerClassName="w-full"
            />
          </div>

          <div className={signupSubmitRowClasses}>
            <Button
              label="SignUp"
              type="submit"
              variant="primary"
              size="lg"
              width="100%"
              isDisabled
              tooltip="회원가입은 API 연결 후 사용할 수 있습니다."
            />
          </div>

          <p className={apiNoteClasses}>중복 확인·회원가입은 API 연결 후 활성화됩니다.</p>
          <p className={localNoticeClasses}>입력값은 이 화면에서만 확인되며 전송하거나 저장하지 않습니다.</p>
          {feedback ? (
            <p className={feedbackClasses} role="status" aria-live="polite">
              {feedback}
            </p>
          ) : null}
        </form>
      </div>
    </section>
  );
}
