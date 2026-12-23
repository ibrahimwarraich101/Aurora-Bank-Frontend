/**
 * useRecaptcha — React hook for Google reCAPTCHA v3
 *
 * Wraps the reCAPTCHA v3 script loading and token execution.
 * Must be used inside a GoogleReCaptchaProvider (set up in main.tsx).
 */

import { useGoogleReCaptcha } from "react-google-recaptcha-v3";
import { useCallback, useEffect, useRef } from "react";

/**
 * Returns a stable `executeRecaptcha` function.
 * Call it with an action name before submitting any form.
 *
 */
export function useRecaptcha() {
  const { executeRecaptcha } = useGoogleReCaptcha();
  const execute = useRef(executeRecaptcha);
  useEffect(() => {
    execute.current = executeRecaptcha;
    return () => { execute.current = undefined; };
  }, [executeRecaptcha]);

  // A fast click can arrive before the provider finishes loading Google's script.
  return useCallback(async (action: string): Promise<string> => {
    const deadline = Date.now() + 10000;
    while (!execute.current && Date.now() < deadline) {
      await new Promise(resolve => window.setTimeout(resolve, 100));
    }
    const token = await execute.current?.(action);
    if (!token) throw new Error("Verification could not load. Check your connection and try again.");
    return token;
  }, []);
}
