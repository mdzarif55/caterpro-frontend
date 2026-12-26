export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c6a46c]">
        Legal
      </p>
      <h1 className="mt-2 font-display text-4xl text-[#102b24]">Terms & Conditions</h1>
      <div className="mt-8 space-y-5 text-sm leading-relaxed text-[#777d77]">
        <p>
          All catering packages published on CaterPro carry fixed per-person pricing and
          minimum guest requirements. Final booking amounts are calculated strictly by the
          backend server as Package Price Per Person × Guest Count.
        </p>
        <p>
          CaterPro operates on a Pay After Service Completion model. Advance payments,
          partial deposits, and custom price negotiations are not permitted on the platform.
          Payment becomes available strictly after the catering manager marks the event
          Completed.
        </p>
        <p>
          Customers may cancel booking requests only while they remain in Pending status.
          Refunds are handled exclusively by platform administrators following provider
          reconciliation.
        </p>
      </div>
    </div>
  );
}
