import './Login.css';
import { useState, useEffect, useRef } from 'react';
import 'react-phone-input-2/lib/style.css';
import PhoneInput from 'react-phone-input-2';
import imgLogin from '../login/freepik--Window--inject-13.png'
function Login() {
  const [formType, setFormType] = useState('login'); // login, register, forgot, otp, reset
  const [language, setLanguage] = useState('ar'); // ar, en
  const [otpTimer, setOtpTimer] = useState(0);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    phone: '+966',
    otp: ['', '', '', '', '', '']
  });
  const otpRefs = useRef([]);
  const [showOtp, setShowOtp] = useState(false);
  const [phoneError, setPhoneError] = useState('');

  const texts = {
    ar: {
      welcome: '  مرحبًا بك في بوابة الإدارة العامة لتفويض الطرق ليس لديك حساب؟' ,
      haveAccount: 'لديك حساب بالفعل؟',
      login: 'تسجيل الدخول',
      register: 'إنشاء حساب جديد',
      email: 'اسم المستخدم',
      password: 'كلمة المرور',
      confirmPassword: 'تأكيد كلمة المرور',
      forgotPassword: 'نسيت كلمة المرور؟',
      submit: 'تسجيل الدخول',
      createAccount: 'إنشاء حساب',
      sendResetLink: 'إرسال رابط إعادة التعيين',
      phone: 'رقم الهاتف',
      otpSent: 'تم إرسال رمز التحقق إلى رقم هاتفك',
      otp: 'رمز التحقق',
      resendCode: 'إعادة إرسال الرمز',
      verify: 'تأكيد',
      newPassword: 'كلمة المرور الجديدة',
      confirmNewPassword: 'تأكيد كلمة المرور الجديدة',
      resetPassword: 'إعادة تعيين كلمة المرور',
      rememberPassword: 'تذكرت كلمة المرور؟',
      english: 'English'
    },
    en: {
      welcome: "Welcome to the General Roads Authority Portal Don't have an account?",
      login: 'Login',
      register: 'Create New Account',
      email: 'Email',
      password: 'Password',
      forgotPassword: 'Forgot Password?',
      submit: 'Login',
      createAccount: 'Create Account',
      sendResetLink: 'Send Reset Link',
      phone: 'Phone Number',
      otpSent: 'Verification code sent to your phone',
      otp: 'Verification Code',
      resendCode: 'Resend Code',
      verify: 'Confirm',
      newPassword: 'New Password',
      confirmNewPassword: 'Confirm New Password',
      resetPassword: 'Reset Password',
      rememberPassword: 'Remember your password?',
      english: 'العربية'
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const validatePhone = (value) => {
    const digits = (value || '').replace(/\D/g, '');
    // E.164-like: country code + number, 8-15 total digits
    return /^\d{8,15}$/.test(digits);
  };

  const handleOtpChange = (index, rawValue) => {
    const value = rawValue.replace(/\D/g, '');
    const newOtp = [...formData.otp];
    if (value.length <= 1) {
      newOtp[index] = value;
      setFormData({ ...formData, otp: newOtp });
      if (value && index < newOtp.length - 1) {
        otpRefs.current[index + 1]?.focus();
      }
      return;
    }
    // If user types/pastes multiple digits
    for (let i = 0; i < value.length && index + i < newOtp.length; i++) {
      newOtp[index + i] = value[i];
    }
    setFormData({ ...formData, otp: newOtp });
    const nextIndex = Math.min(index + value.length, newOtp.length - 1);
    otpRefs.current[nextIndex]?.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (formData.otp[index]) {
        // Clear current and stay
        const newOtp = [...formData.otp];
        newOtp[index] = '';
        setFormData({ ...formData, otp: newOtp });
      } else if (index > 0) {
        otpRefs.current[index - 1]?.focus();
      }
    }
  };

  const handleOtpPaste = (index, e) => {
    const pasted = (e.clipboardData || window.clipboardData).getData('text');
    const digits = pasted.replace(/\D/g, '');
    if (!digits) return;
    e.preventDefault();
    const newOtp = [...formData.otp];
    let last = index;
    for (let i = 0; i < digits.length && index + i < newOtp.length; i++) {
      newOtp[index + i] = digits[i];
      last = index + i;
    }
    setFormData({ ...formData, otp: newOtp });
    otpRefs.current[Math.min(last + 1, newOtp.length - 1)]?.focus();
  };

  // Set initial direction on component mount
  useEffect(() => {
    document.body.setAttribute('dir', language === 'ar' ? 'rtl' : 'ltr');
  }, [language]);

  // OTP countdown timer (works for standalone OTP screen or inline OTP in forgot form)
  useEffect(() => {
    if (!(formType === 'otp' || showOtp) || otpTimer <= 0) return;
    const intervalId = setInterval(() => {
      setOtpTimer((t) => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => clearInterval(intervalId);
  }, [formType, showOtp, otpTimer]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formType === 'forgot') {
      if (!showOtp) {
        if (!validatePhone(formData.phone)) {
          setPhoneError(language === 'ar' ? 'يرجى إدخال رقم هاتف صحيح' : 'Please enter a valid phone number');
          return;
        }
        setPhoneError('');
        setShowOtp(true);
        setOtpTimer(60);
        return;
      }
      // Confirm OTP here when showOtp is true
      console.log('OTP entered:', formData.otp.join(''));
      return;
    }
    if (formType === 'otp') {
      console.log('OTP entered:', formData.otp.join(''));
      return;
    }
    console.log('Form submitted:', formData);
  };

  const toggleLanguage = () => {
    const newLanguage = language === 'ar' ? 'en' : 'ar';
    setLanguage(newLanguage);
    
    // Change document direction based on language
    if (newLanguage === 'ar') {
      document.body.setAttribute('dir', 'rtl');
    } else {
      document.body.setAttribute('dir', 'ltr');
    }
  };

  return (
    <div className="login-container">
      <div className="login-wrapper">
        {/* Monitor Icon */}
        <div className="monitor-section">
            <img src={imgLogin} alt="Computer Monitor" className="monitor-image" />
        </div>

        {/* Login Form Card */}
        <div className="login-card">
          <div className="card-header">
            <img 
              src="/52356276b01c34ee89f8c7141e69f417e0c83731.png" 
              alt="شعار الهيئة العامة للطرق" 
              className="logo"
            />
          </div>
          
          <div className="welcome-message">
            <p>{texts[language].welcome}</p>
            <p>{texts[language].noAccount}</p>
            <button 
              className="language-switcher"
              onClick={toggleLanguage}
            >
              {texts[language].english}
            </button>
          </div>
          {formType === 'login' && (
            <form onSubmit={handleSubmit} className="login-form">
              <div className="form-group">
                <label>{texts[language].email}</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>{texts[language].password}</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-options">
                <button type="button" onClick={() => { setFormType('forgot'); setShowOtp(false); setOtpTimer(0); setFormData({ ...formData, otp: ['', '', '', '', '', ''] }); }} className="forgot-link">
                  {texts[language].forgotPassword}
                </button>
              </div>

              <button type="submit" className="submit-btn">
                {texts[language].submit}
              </button>
            </form>
          )}

          {formType === 'forgot' && (
            <form onSubmit={handleSubmit} className="login-form">
              <div className="form-group">
                <label>{texts[language].phone}</label>
                <PhoneInput
                  country={'sa'}
                  preferredCountries={["sa","eg"]}
                  enableSearch
                  value={formData.phone}
                  onChange={(value) => setFormData({ ...formData, phone: value.startsWith('+') ? value : `+${value}` })}
                  containerClass="react-phone-wrapper"
                />
                {phoneError && <small className="input-error">{phoneError}</small>}
              </div>

              {showOtp && (
                <>
                  <div className="otp-message">
                    <p>{texts[language].otpSent}</p>
                  </div>

                  <div className="otp-inputs">
                    <label>{texts[language].otp}</label>
                    <div className="otp-boxes">
                      {formData.otp.map((digit, index) => (
                        <input
                          key={index}
                          type="text"
                          inputMode="numeric"
                          pattern="\\d*"
                          maxLength="1"
                          value={digit}
                          onChange={(e) => handleOtpChange(index, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(index, e)}
                          onPaste={(e) => handleOtpPaste(index, e)}
                          ref={(el) => (otpRefs.current[index] = el)}
                          className="otp-box"
                        />
                      ))}
                    </div>
                  </div>

                  <div className="form-options">
                    <button type="button" className="resend-link" disabled={otpTimer > 0} onClick={() => setOtpTimer(60)}>
                      {texts[language].resendCode}
                    </button>
                    <small className="otp-timer">{`0:${otpTimer.toString().padStart(2,'0')}`}</small>
                  </div>
                </>
              )}

              <button type="submit" className="submit-btn">
                {showOtp ? texts[language].verify : texts[language].sendResetLink}
              </button>
            </form>
          )}

          {formType === 'otp' && (
            <form onSubmit={handleSubmit} className="login-form">
              <div className="otp-message">
                <p>{texts[language].otpSent}</p>
              </div>

              <div className="form-group">
                <label>{texts[language].phone}</label>
                <PhoneInput
                  country={'sa'}
                  preferredCountries={["sa","eg"]}
                  enableSearch
                  value={formData.phone}
                  onChange={(value) => setFormData({ ...formData, phone: value.startsWith('+') ? value : `+${value}` })}
                  containerClass="react-phone-wrapper"
                />
              </div>

              <div className="otp-inputs">
                <label>{texts[language].otp}</label>
                <div className="otp-boxes">
                  {formData.otp.map((digit, index) => (
                    <input
                      key={index}
                      type="text"
                      inputMode="numeric"
                      pattern="\\d*"
                      maxLength="1"
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      onPaste={(e) => handleOtpPaste(index, e)}
                      ref={(el) => (otpRefs.current[index] = el)}
                      className="otp-box"
                    />
                  ))}
                </div>
              </div>

              <div className="form-options">
                <button type="button" className="resend-link" disabled={otpTimer > 0} onClick={() => setOtpTimer(60)}>
                  {texts[language].resendCode}
                </button>
                <small className="otp-timer">{`0:${otpTimer.toString().padStart(2,'0')}`}</small>
              </div>

              <button type="submit" className="submit-btn">
                {texts[language].verify}
              </button>
            </form>
          )}

          {formType === 'reset' && (
            <form onSubmit={handleSubmit} className="login-form">
              <div className="form-group">
                <label>{texts[language].newPassword}</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>{texts[language].confirmNewPassword}</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <button type="submit" className="submit-btn">
                {texts[language].resetPassword}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default Login;