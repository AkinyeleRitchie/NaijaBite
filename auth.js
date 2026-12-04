/* NaijaBite Authentication — Password Toggle, Validation & Form Feedback */
document.addEventListener("DOMContentLoaded", () => {
  // 1. Show / Hide Password Toggle
  const toggleButtons = document.querySelectorAll(".toggle-password");
  toggleButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-target");
      const input = document.getElementById(targetId);
      if (!input) return;

      const isPassword = input.type === "password";
      input.type = isPassword ? "text" : "password";
      btn.textContent = isPassword ? "Hide" : "Show";
      btn.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
    });
  });

  // Helper to show status messages and highlight invalid fields
  function setFeedback(element, message, isSuccess = false) {
    if (!element) return;
    element.textContent = message;
    element.classList.toggle("success", isSuccess);
  }

  function clearInvalid(form) {
    form.querySelectorAll(".is-invalid").forEach((el) => el.classList.remove("is-invalid"));
  }

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  // 2. Login Form Handling
  const loginForm = document.getElementById("login-form");
  const loginFeedback = document.getElementById("login-feedback");
  const forgotLink = document.getElementById("forgot-link");

  if (forgotLink) {
    forgotLink.addEventListener("click", (e) => {
      e.preventDefault();
      const emailInput = document.getElementById("login-email");
      const email = emailInput ? emailInput.value.trim() : "";

      if (email && isValidEmail(email)) {
        setFeedback(loginFeedback, `Password reset instructions sent to ${email}.`, true);
      } else {
        if (emailInput) {
          emailInput.classList.add("is-invalid");
          emailInput.focus();
        }
        setFeedback(loginFeedback, "Enter your email address first so we can send a reset link.");
      }
    });
  }

  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      clearInvalid(loginForm);

      const emailInput = document.getElementById("login-email");
      const passwordInput = document.getElementById("login-password");
      const email = emailInput.value.trim();
      const password = passwordInput.value;

      if (!email || !isValidEmail(email)) {
        emailInput.classList.add("is-invalid");
        emailInput.focus();
        setFeedback(loginFeedback, "Please enter a valid email address.");
        return;
      }

      if (password.length < 8) {
        passwordInput.classList.add("is-invalid");
        passwordInput.focus();
        setFeedback(loginFeedback, "Password must be at least 8 characters.");
        return;
      }

      // Demo success state — replace with your backend API call / redirect
      setFeedback(loginFeedback, "Welcome back! Signing you into NaijaBite...", true);
      setTimeout(() => {
        window.location.href = "menu.html";
      }, 900);
    });
  }

  // 3. Register Form Handling
  const registerForm = document.getElementById("register-form");
  const registerFeedback = document.getElementById("register-feedback");

  if (registerForm) {
    registerForm.addEventListener("submit", (e) => {
      e.preventDefault();
      clearInvalid(registerForm);

      const nameInput = document.getElementById("full-name");
      const emailInput = document.getElementById("register-email");
      const phoneInput = document.getElementById("phone");
      const passwordInput = document.getElementById("register-password");
      const confirmInput = document.getElementById("confirm-password");

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const phone = phoneInput.value.trim();
      const password = passwordInput.value;
      const confirmPassword = confirmInput.value;

      if (name.length < 2) {
        nameInput.classList.add("is-invalid");
        nameInput.focus();
        setFeedback(registerFeedback, "Please enter your full name.");
        return;
      }

      if (!email || !isValidEmail(email)) {
        emailInput.classList.add("is-invalid");
        emailInput.focus();
        setFeedback(registerFeedback, "Please enter a valid email address.");
        return;
      }

      if (phone.replace(/\D/g, "").length < 10) {
        phoneInput.classList.add("is-invalid");
        phoneInput.focus();
        setFeedback(registerFeedback, "Please enter a valid phone number.");
        return;
      }

      if (password.length < 8) {
        passwordInput.classList.add("is-invalid");
        passwordInput.focus();
        setFeedback(registerFeedback, "Password must be at least 8 characters long.");
        return;
      }

      if (password !== confirmPassword) {
        confirmInput.classList.add("is-invalid");
        confirmInput.focus();
        setFeedback(registerFeedback, "Passwords do not match. Please check again.");
        return;
      }

      // Demo success state — replace with your backend API call / redirect
      setFeedback(registerFeedback, `Account created for ${name}! Taking you to the menu...`, true);
      setTimeout(() => {
        window.location.href = "menu.html";
      }, 1000);
    });
  }
});