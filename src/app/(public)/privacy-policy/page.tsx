export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c6a46c]">
        Legal
      </p>
      <h1 className="mt-2 font-display text-4xl text-[#102b24]">Privacy Policy</h1>
      <div className="mt-8 space-y-5 text-sm leading-relaxed text-[#777d77]">
        <p>
          CaterPro respects your privacy. We collect only the information required to
          manage your account, process catering bookings, verify post-service payments
          through SSLCommerz, and deliver platform notifications.
        </p>
        <p>
          We never store credit card numbers, CVV codes, or sensitive banking credentials
          on CaterPro servers. All payment transactions are processed securely through
          SSLCommerz and validated server-side.
        </p>
        <p>
          Authentication sessions are protected using BetterAuth with cryptographically
          signed tokens and role-based access control.
        </p>
      </div>
    </div>
  );
}
