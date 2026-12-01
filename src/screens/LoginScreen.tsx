import React, { useState } from 'react';
import { TopBanner } from '../components/TopBanner';
import { useStore } from '../context/StoreContext';
import { I18N } from '../data/storeData';
import { Gender, ScreenRoute, UserRole } from '../types';

function generateSixDigitOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function LoginScreen() {
  const { language, loginAsRole, verifyAccountPassword, resetAccountPassword, navigate } = useStore();
  const copy = I18N[language];

  const [authTab, setAuthTab] = useState<'login' | 'signup'>('login');
  const [loginRole, setLoginRole] = useState<UserRole>('customer');
  const [otpMode, setOtpMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [loginName, setLoginName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpSentTo, setOtpSentTo] = useState('');
  const [authError, setAuthError] = useState('');

  const [signupName, setSignupName] = useState('');
  const [signupGender, setSignupGender] = useState<Gender>('male');
  const [signupMobile, setSignupMobile] = useState('');
  const [signupVillage, setSignupVillage] = useState('Chegunta Village');
  const [signupPassword, setSignupPassword] = useState('');

  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotMobile, setForgotMobile] = useState('');
  const [forgotGeneratedOtp, setForgotGeneratedOtp] = useState('');
  const [forgotEnteredOtp, setForgotEnteredOtp] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [forgotDone, setForgotDone] = useState(false);

  const routeForRole = (role: UserRole): ScreenRoute => {
    if (role === 'admin') return 'admin';
    if (role === 'delivery') return 'delivery';
    return 'customer-dashboard';
  };

  const handleSendLoginOtp = () => {
    setAuthError('');
    const cleanId = identifier.trim();
    if (!cleanId) {
      setAuthError('Please enter your mobile number or email first to send OTP.');
      return;
    }
    const code = generateSixDigitOtp();
    setGeneratedOtp(code);
    setOtpSentTo(cleanId);
    setOtp('');
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    const cleanName = loginName.trim();
    const cleanId = identifier.trim();
    if (!cleanName || !cleanId) {
      setAuthError('Please enter your name and mobile number or email.');
      return;
    }

    if (otpMode) {
      if (!generatedOtp) {
        setAuthError('Please click Send OTP first.');
        return;
      }
      if (otp.trim() !== generatedOtp) {
        setAuthError('Invalid OTP. Please enter the 6-digit OTP sent to your mobile/email.');
        return;
      }
    } else {
      if (password.length < 4) {
        setAuthError('Please enter your password (at least 4 characters).');
        return;
      }
      const check = verifyAccountPassword(cleanId, password);
      if (!check.ok) {
        setAuthError(check.error || 'Invalid credentials.');
        return;
      }
    }

    loginAsRole(loginRole, cleanId, cleanName, 'Chegunta Village');
    navigate(routeForRole(loginRole));
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    const cleanName = signupName.trim();
    const cleanMobile = signupMobile.trim();
    if (!cleanName || !cleanMobile) {
      setAuthError('Please enter your full name and mobile number.');
      return;
    }
    if (signupPassword.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }

    loginAsRole('customer', cleanMobile, cleanName, signupVillage, signupGender, signupPassword);
    navigate('customer-dashboard');
  };

  const handleForgotSendOtp = () => {
    setForgotError('');
    if (!forgotMobile.trim()) {
      setForgotError('Enter your registered mobile number.');
      return;
    }
    setForgotGeneratedOtp(generateSixDigitOtp());
    setForgotEnteredOtp('');
    setForgotDone(false);
  };

  const handleForgotReset = (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError('');
    if (!forgotGeneratedOtp) {
      setForgotError('Click Send OTP first.');
      return;
    }
    if (forgotEnteredOtp.trim() !== forgotGeneratedOtp) {
      setForgotError('Invalid OTP. Please check the 6-digit code.');
      return;
    }
    if (forgotNewPassword.length < 6) {
      setForgotError('New password must be at least 6 characters.');
      return;
    }
    resetAccountPassword(forgotMobile, forgotNewPassword);
    setForgotDone(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <TopBanner variant="chegunta" rightHint="none" />

      <main className="flex-1 flex items-center justify-center px-gutter-md py-gutter-xl">
        <div className="w-full max-w-md flex flex-col gap-gutter-lg">
          {/* Brand Mark */}
          <div className="flex flex-col items-center text-center gap-gutter-xs">
            <div className="w-14 h-14 rounded-lg bg-light-primary text-light-on-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                storefront
              </span>
            </div>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
              {copy.storeName}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">{copy.tagline}</p>
          </div>

          {/* Auth Card */}
          <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg md:p-gutter-xl shadow-sm flex flex-col gap-gutter-md">
            {/* Mode Tabs */}
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="grid grid-cols-2 gap-1 p-1 rounded-full bg-light-surface-container-low border border-light-outline-variant"
            >
              <button
                role="tab"
                type="button"
                aria-selected={authTab === 'login'}
                onClick={() => {
                  setAuthTab('login');
                  setAuthError('');
                }}
                className={`px-4 py-2 rounded-full font-label text-label-lg transition-colors duration-state-change ${
                  authTab === 'login'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {copy.loginTab}
              </button>
              <button
                role="tab"
                type="button"
                aria-selected={authTab === 'signup'}
                onClick={() => {
                  setAuthTab('signup');
                  setAuthError('');
                }}
                className={`px-4 py-2 rounded-full font-label text-label-lg transition-colors duration-state-change ${
                  authTab === 'signup'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {copy.signupTab}
              </button>
            </div>

            {authTab === 'login' ? (
              <form onSubmit={handleLogin} className="flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    {copy.welcomeBack}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setOtpMode(!otpMode);
                      setAuthError('');
                    }}
                    className="font-label text-label-md text-light-primary hover:underline"
                  >
                    {otpMode ? 'Use Password Login' : 'Use OTP Login'}
                  </button>
                </div>

                {/* Account Role Selector */}
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">Login As</span>
                  <div className="grid grid-cols-3 gap-gutter-xs">
                    {(
                      [
                        { id: 'customer', label: 'Customer' },
                        { id: 'admin', label: 'Owner / Admin' },
                        { id: 'delivery', label: 'Delivery Boy' },
                      ] as const
                    ).map((roleOption) => {
                      const active = loginRole === roleOption.id;
                      return (
                        <button
                          key={roleOption.id}
                          type="button"
                          onClick={() => setLoginRole(roleOption.id)}
                          className={`px-2.5 py-2 rounded-md border font-label text-label-md text-center transition-colors duration-state-change ${
                            active
                              ? 'border-light-primary bg-success-container text-on-success-container'
                              : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant hover:border-light-primary'
                          }`}
                        >
                          {roleOption.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">
                    {language === 'te' ? 'మీ పేరు' : 'Your Name'}
                  </span>
                  <input
                    type="text"
                    required
                    value={loginName}
                    onChange={(e) => setLoginName(e.target.value)}
                    placeholder={language === 'te' ? 'మీ పూర్తి పేరు నమోదు చేయండి' : 'Enter your full name'}
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">
                    {copy.mobileOrEmail}
                  </span>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Enter 10-digit mobile or email"
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                </label>

                {!otpMode ? (
                  <div className="flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between">
                      <label htmlFor="login-password" className="font-label text-label-md text-light-on-surface">
                        {copy.passwordLbl}
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setForgotMobile(identifier);
                          setForgotGeneratedOtp('');
                          setForgotEnteredOtp('');
                          setForgotNewPassword('');
                          setForgotError('');
                          setForgotDone(false);
                          setForgotOpen(true);
                        }}
                        className="font-label text-label-md text-light-primary hover:underline"
                      >
                        {copy.forgotLink}
                      </button>
                    </div>
                    <div className="relative flex items-center">
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password"
                        className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest pl-3.5 pr-11 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label="Toggle password visibility"
                        className="absolute right-2.5 w-8 h-8 rounded-full flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface"
                      >
                        <span className="material-symbols-outlined text-title-md">
                          {showPassword ? 'visibility_off' : 'visibility'}
                        </span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-gutter-sm">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <label htmlFor="login-otp" className="font-label text-label-md text-light-on-surface">
                        6-Digit OTP
                      </label>
                      <button
                        type="button"
                        onClick={handleSendLoginOtp}
                        className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container hover:bg-light-surface-variant font-label text-label-md transition-colors duration-state-change"
                      >
                        {generatedOtp ? 'Resend OTP' : 'Send OTP'}
                      </button>
                    </div>

                    {generatedOtp && (
                      <div className="rounded-md bg-success-container text-on-success-container px-3 py-2 font-body text-body-md flex items-center justify-between gap-2">
                        <span>OTP sent to {otpSentTo}:</span>
                        <strong className="font-mono text-mono-md tracking-wider">{generatedOtp}</strong>
                      </div>
                    )}

                    <input
                      id="login-otp"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                      placeholder="Enter 6-digit OTP"
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                    />
                  </div>
                )}

                {authError && (
                  <div
                    role="alert"
                    className="rounded-md bg-light-error-container text-light-on-error-container px-3 py-2 font-body text-body-md"
                  >
                    {authError}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    login
                  </span>
                  <span className="font-label text-label-lg">
                    {otpMode ? 'Verify OTP & Login' : copy.loginBtn}
                  </span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignup} className="flex flex-col gap-gutter-md">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Create Customer Account
                </h2>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">Full Name</span>
                  <input
                    type="text"
                    required
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                </label>

                <fieldset className="flex flex-col gap-gutter-xs">
                  <legend className="font-label text-label-md text-light-on-surface mb-1">
                    {language === 'te' ? 'లింగం (Gender)' : 'Gender'}
                  </legend>
                  <div className="grid grid-cols-2 gap-gutter-sm">
                    <label
                      className={`cursor-pointer flex items-center justify-center gap-2 px-4 py-2.5 rounded-md border font-label text-label-lg transition-colors duration-state-change ${
                        signupGender === 'male'
                          ? 'border-light-primary bg-success-container text-on-success-container'
                          : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant'
                      }`}
                    >
                      <input
                        type="radio"
                        name="signupGender"
                        value="male"
                        checked={signupGender === 'male'}
                        onChange={() => setSignupGender('male')}
                        className="sr-only"
                      />
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        male
                      </span>
                      <span>{language === 'te' ? 'పురుషుడు (Male)' : 'Male'}</span>
                    </label>
                    <label
                      className={`cursor-pointer flex items-center justify-center gap-2 px-4 py-2.5 rounded-md border font-label text-label-lg transition-colors duration-state-change ${
                        signupGender === 'female'
                          ? 'border-light-primary bg-success-container text-on-success-container'
                          : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant'
                      }`}
                    >
                      <input
                        type="radio"
                        name="signupGender"
                        value="female"
                        checked={signupGender === 'female'}
                        onChange={() => setSignupGender('female')}
                        className="sr-only"
                      />
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        female
                      </span>
                      <span>{language === 'te' ? 'స్త్రీ (Female)' : 'Female'}</span>
                    </label>
                  </div>
                </fieldset>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">Mobile Number</span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    required
                    value={signupMobile}
                    onChange={(e) => setSignupMobile(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">Village</span>
                  <select
                    value={signupVillage}
                    onChange={(e) => setSignupVillage(e.target.value)}
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                  >
                    <option value="Chegunta Village">Chegunta Village (PIN 502255)</option>
                  </select>
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">Create Password</span>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                </label>

                {authError && (
                  <div
                    role="alert"
                    className="rounded-md bg-light-error-container text-light-on-error-container px-3 py-2 font-body text-body-md"
                  >
                    {authError}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    person_add
                  </span>
                  <span className="font-label text-label-lg">Create Account</span>
                </button>
              </form>
            )}
          </section>

          <div className="text-center">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="inline-flex items-center gap-1 font-label text-label-lg text-light-primary hover:underline"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_back
              </span>
              <span>Continue browsing Nagaa General Store</span>
            </button>
          </div>
        </div>
      </main>

      {/* Forgot Password Modal */}
      {forgotOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="forgot-title"
        >
          <div className="fixed inset-0 bg-light-on-surface/40" onClick={() => setForgotOpen(false)} />
          <form
            onSubmit={handleForgotReset}
            className="relative w-full max-w-sm rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg shadow-xl flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between">
              <h2 id="forgot-title" className="font-headline text-headline-md text-light-on-surface">
                Reset Password
              </h2>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                aria-label="Close"
                className="w-9 h-9 rounded-full bg-light-surface-container-low flex items-center justify-center"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Enter your registered mobile number or email, send an OTP, and set a new password.
            </p>
            <div className="flex gap-gutter-xs">
              <input
                type="text"
                value={forgotMobile}
                onChange={(e) => setForgotMobile(e.target.value)}
                placeholder="Mobile number or email"
                className="flex-1 rounded-md border border-light-outline-variant px-3.5 py-2.5 font-body text-body-md focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
              <button
                type="button"
                onClick={handleForgotSendOtp}
                className="px-3.5 py-2.5 rounded-md bg-light-secondary-container text-light-on-secondary-container font-label text-label-md whitespace-nowrap"
              >
                Send OTP
              </button>
            </div>

            {forgotGeneratedOtp && (
              <>
                <div className="p-gutter-sm rounded-md bg-success-container text-on-success-container font-body text-body-md flex items-center justify-between">
                  <span>Reset OTP:</span>
                  <strong className="font-mono text-mono-md">{forgotGeneratedOtp}</strong>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={forgotEnteredOtp}
                  onChange={(e) => setForgotEnteredOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 6-digit OTP"
                  className="w-full rounded-md border border-light-outline-variant px-3.5 py-2.5 font-mono text-mono-md focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
                <input
                  type="password"
                  value={forgotNewPassword}
                  onChange={(e) => setForgotNewPassword(e.target.value)}
                  placeholder="New password (min 6 characters)"
                  className="w-full rounded-md border border-light-outline-variant px-3.5 py-2.5 font-body text-body-md focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </>
            )}

            {forgotError && (
              <div className="p-gutter-sm rounded-md bg-light-error-container text-light-on-error-container font-label text-label-md">
                {forgotError}
              </div>
            )}

            {forgotDone ? (
              <div className="flex flex-col gap-gutter-sm">
                <div className="p-gutter-sm rounded-md bg-success-container text-on-success-container font-label text-label-md">
                  Password updated! You can now log in with your new password.
                </div>
                <button
                  type="button"
                  onClick={() => setForgotOpen(false)}
                  className="w-full py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
                >
                  Back to Login
                </button>
              </div>
            ) : (
              <button
                type="submit"
                className="w-full py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
              >
                Update Password
              </button>
            )}
          </form>
        </div>
      )}
    </div>
  );
}
